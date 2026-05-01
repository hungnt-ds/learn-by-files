import { Octokit } from "@octokit/rest";

export interface GitHubUser {
  login: string;
  avatar_url: string;
  name: string | null;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
}

class GitHubService {
  private octokit: Octokit | null = null;
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem("gh_pat");
    if (this.token) {
      this.initOctokit(this.token);
    }
  }

  private initOctokit(token: string) {
    this.octokit = new Octokit({ auth: token });
  }

  async setToken(token: string) {
    this.token = token;
    localStorage.setItem("gh_pat", token);
    this.initOctokit(token);
    return await this.getUser();
  }

  logout() {
    this.token = null;
    this.octokit = null;
    localStorage.removeItem("gh_pat");
    localStorage.removeItem("gh_repo");
  }

  async getUser(): Promise<GitHubUser> {
    if (!this.octokit) throw new Error("Not authenticated");
    const { data } = await this.octokit.rest.users.getAuthenticated();
    return {
      login: data.login,
      avatar_url: data.avatar_url,
      name: data.name,
    };
  }

  async getRepos(): Promise<GitHubRepo[]> {
    if (!this.octokit) throw new Error("Not authenticated");
    const { data } = await this.octokit.rest.repos.listForAuthenticatedUser({
      sort: "updated",
      per_page: 100,
    });
    return data.map((repo) => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
    }));
  }

  async saveFile(repoFullName: string, path: string, content: string, message: string) {
    if (!this.octokit) throw new Error("Not authenticated");
    const [owner, repo] = repoFullName.split("/");

    let sha: string | undefined;
    try {
      const { data } = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path,
      });
      if (!Array.isArray(data)) {
        sha = data.sha;
      }
    } catch (e) {
      // File doesn't exist, ignore
    }

    await this.octokit.rest.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: btoa(unescape(encodeURIComponent(content))), // Handle Unicode
      sha,
    });
  }

  async getFiles(repoFullName: string, path: string): Promise<any[]> {
    if (!this.octokit) throw new Error("Not authenticated");
    const [owner, repo] = repoFullName.split("/");

    try {
      const { data } = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path,
      });

      if (Array.isArray(data)) {
        const jsonFiles = data.filter(file => file.name.endsWith('.json'));
        
        const contents = await Promise.all(jsonFiles.map(async file => {
          const res = await this.octokit!.rest.repos.getContent({
            owner,
            repo,
            path: file.path,
          });
          
          if (!Array.isArray(res.data) && 'content' in res.data) {
            const decoded = decodeURIComponent(escape(atob(res.data.content)));
            return JSON.parse(decoded);
          }
          return null;
        }));

        return contents.filter(c => c !== null);
      }
      return [];
    } catch (e) {
      console.error("Error loading files:", e);
      return [];
    }
  }

  isAuthenticated() {
    return !!this.token;
  }
}

export const githubService = new GitHubService();
