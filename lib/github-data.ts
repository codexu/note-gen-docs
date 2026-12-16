// GitHub 数据缓存和静态生成工具
import { unstable_cache } from 'next/cache';

type GitHubContributor = {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  contributions: number;
};

export type Contributor = GitHubContributor | {
  name: string;
  contributions: number;
};

type GitHubStats = {
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
};

export type GitHubIssue = {
  id: number;
  number: number;
  title: string;
  html_url: string;
  state: string;
  created_at: string;
  comments: number;
  user: {
    login: string;
    avatar_url: string;
  };
  labels: {
    name: string;
    color: string;
  }[];
};

type GitHubIssuesData = {
  issues: GitHubIssue[];
  totalCount: number;
};

type ApiModel = {
  id: string;
  object: string;
  created: number;
  owned_by: string;
  supported_endpoint_types: string[];
}

// Cache only complete rosters. A failed page must not replace a previous successful fetch.
export const getContributorRoster = unstable_cache(
  async (): Promise<Contributor[]> => {
    const headers = new Headers({
      Accept: 'application/vnd.github+json',
      'User-Agent': 'NoteGen-Website',
    });
    if (process.env.GITHUB_TOKEN) {
      headers.set('Authorization', `Bearer ${process.env.GITHUB_TOKEN}`);
    }

    const contributors: Contributor[] = [];
    const seen = new Set<number>();
    const perPage = 100;
    for (let page = 1; ; page++) {
      const response = await fetch(
        `https://api.github.com/repos/codexu/note-gen/contributors?anon=1&per_page=${perPage}&page=${page}`,
        { headers, cache: 'no-store', signal: AbortSignal.timeout(8000) }
      );
      if (!response.ok) throw new Error(`GitHub contributors page ${page} returned ${response.status}`);
      if (response.status === 204) break;

      const items = await response.json();
      if (!Array.isArray(items)) throw new Error('Invalid GitHub contributors response');
      for (const item of items) {
        if (item.type === 'Anonymous') {
          // Unlinked commit authors have no GitHub profile. Never forward their email.
          contributors.push({ name: item.name, contributions: item.contributions });
        } else if (!seen.has(item.id)) {
          const { id, login, avatar_url, html_url, contributions } = item;
          seen.add(id);
          contributors.push({ id, login, avatar_url, html_url, contributions });
        }
      }

      if (items.length < perPage) break;
    }
    return contributors;
  },
  ['github-contributor-roster'],
  { revalidate: 3600, tags: ['github-data'] }
);

// Preserve the account-only response of /api/contributors.
export async function getContributors() {
  return (await getContributorRoster()).filter((person): person is GitHubContributor => 'login' in person);
}

// 获取 GitHub 统计数据（带缓存）
export const getGitHubStats = unstable_cache(
  async (): Promise<GitHubStats> => {
    try {
      const token = process.env.GITHUB_TOKEN;

      const headers = new Headers();
      headers.set('Accept', 'application/vnd.github.v3+json');
      headers.set('User-Agent', 'NoteGen-Website');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      const response = await fetch('https://api.github.com/repos/codexu/note-gen', {
        headers,
        cache: 'no-store',
      });

      if (!response.ok) {
        console.error('GitHub API error:', response.status, response.statusText);
        return { stargazers_count: 0, forks_count: 0, watchers_count: 0 };
      }

      const repoData = await response.json();

      return {
        stargazers_count: repoData.stargazers_count || 0,
        forks_count: repoData.forks_count || 0,
        watchers_count: repoData.watchers_count || 0,
      };
    } catch (error) {
      console.error('Error fetching GitHub stats:', error);
      return { stargazers_count: 0, forks_count: 0, watchers_count: 0 };
    }
  },
  ['github-stats'],
  {
    revalidate: 3600, // 1小时缓存
    tags: ['github-data']
  }
);

// 获取 GitHub Issues（带缓存）
export const getGitHubIssues = unstable_cache(
  async (): Promise<GitHubIssuesData> => {
    try {
      const token = process.env.GITHUB_TOKEN;

      if (!token) {
        console.warn('GITHUB_TOKEN not found in environment variables');
        return { issues: [], totalCount: 0 };
      }

      const headers = new Headers();
      headers.set('Authorization', `Bearer ${token}`);
      headers.set('Accept', 'application/vnd.github.v3+json');
      headers.set('User-Agent', 'NoteGen-Website');

      // 使用搜索 API 获取所有 open issues 的总数
      const searchResponse = await fetch('https://api.github.com/search/issues?q=repo:codexu/note-gen+is:issue+state:open', {
        headers,
        cache: 'no-store',
      });

      let totalCount = 0;
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        totalCount = searchData.total_count || 0;
      }

      // 获取最新的 12 个 issues
      const response = await fetch('https://api.github.com/repos/codexu/note-gen/issues?state=open&labels=feature&sort=updated&per_page=12', {
        headers,
        cache: 'no-store',
      });

      if (!response.ok) {
        console.error('GitHub API error:', response.status, response.statusText);
        return { issues: [], totalCount };
      }

      const issues = await response.json();

      // 过滤掉 pull requests
      const filteredIssues = issues.filter((issue: any) => !issue.pull_request);

      return {
        issues: filteredIssues.map((issue: any) => ({
          id: issue.id,
          number: issue.number,
          title: issue.title,
          html_url: issue.html_url,
          state: issue.state,
          created_at: issue.created_at,
          comments: issue.comments,
          user: {
            login: issue.user.login,
            avatar_url: issue.user.avatar_url,
          },
          labels: issue.labels.map((label: any) => ({
            name: label.name,
            color: label.color,
          })),
        })),
        totalCount
      };
    } catch (error) {
      console.error('Error fetching GitHub issues:', error);
      return { issues: [], totalCount: 0 };
    }
  },
  ['github-issues'],
  {
    revalidate: 1800, // 30分钟缓存
    tags: ['github-data']
  }
);

// 获取 NoteGen 模型数据（带缓存）
export const getNoteGenModels = unstable_cache(
  async (): Promise<ApiModel[]> => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_NOTEGEN_API_KEY || 'sk-1eaNsBvrfrF4hpwdo6AiQlFzcEtZK7GUpBlOcg03Dm3xunbQ';
      
      const headers = new Headers();
      headers.set('Authorization', `Bearer ${apiKey}`);
      
      const response = await fetch('https://api.notegen.top/v1/models', {
        headers,
        cache: 'no-store',
      });

      if (!response.ok) {
        console.error('NoteGen API error:', response.status, response.statusText);
        return [];
      }

      const data = await response.json();
      
      // 过滤出限时体验模型（排除已有的免费模型）
      const freeModelIds = ['Qwen/Qwen3-8B', 'BAAI/bge-m3', 'THUDM/GLM-4.1V-9B-Thinking'];
      const premium = data.data.filter((model: ApiModel) => !freeModelIds.includes(model.id));
      
      return premium;
    } catch (error) {
      console.error('Error fetching NoteGen models:', error);
      return [];
    }
  },
  ['notegen-models'],
  {
    revalidate: 3600, // 1小时缓存
    tags: ['notegen-data']
  }
);

// 客户端缓存工具
export class ClientCache {
  private static cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  static set(key: string, data: any, ttlMinutes: number = 60) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMinutes * 60 * 1000
    });
  }

  static get(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  static clear() {
    this.cache.clear();
  }
}
