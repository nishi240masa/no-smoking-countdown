// Minimal GitHub "contents" API client: read and write one JSON file in the repo.
// Writing needs a token with Contents: Read and write on this repository, so only its owner can do it.

const API = 'https://api.github.com';

export class GitHubError extends Error {
  constructor(status, message) {
    super(message || `GitHub API error ${status}`);
    this.status = status;
  }
}

// The API sends file contents as base64 of UTF-8 bytes.
const decodeBase64 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
const encodeBase64 = text => btoa(Array.from(new TextEncoder().encode(text), b => String.fromCharCode(b)).join(''));

/**
 * @param {{owner: string, repo: string, branch: string}} repo
 * @param {string} token  fine-grained personal access token
 */
export function createGitHub({ owner, repo, branch }, token) {
  async function call(method, path, body) {
    const query = method === 'GET' ? `?ref=${encodeURIComponent(branch)}` : '';
    const res = await fetch(`${API}/repos/${owner}/${repo}/contents/${path}${query}`, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    });
    if (!res.ok) throw new GitHubError(res.status, (await res.json().catch(() => ({}))).message);
    return res.json();
  }

  return {
    /** @returns {Promise<{data: any, sha: string}>} */
    async readJson(path) {
      const file = await call('GET', path);
      return { data: JSON.parse(decodeBase64(file.content)), sha: file.sha };
    },

    /** Commit `data` as the new content of `path`. `sha` must be the version it replaces. */
    async writeJson(path, data, sha, message) {
      const content = encodeBase64(JSON.stringify(data, null, 2) + '\n');
      const res = await call('PUT', path, { message, content, sha, branch });
      return res.content.sha;
    },
  };
}
