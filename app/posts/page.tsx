export const revalidate = 60;

interface Reactions {
  likes: number;
  dislikes: number;
}

interface Post {
  id: number;
  title: string;
  body: string;
  tags: string[];
  reactions: Reactions;
  views: number;
  userId: number;
}

export default async function PostsPage() {
  const res = await fetch("https://dummyjson.com/posts?limit=20", {
    next: { revalidate: 60 },
  });
  const data = await res.json();
  const posts: Post[] = data.posts;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Posts Feed</h1>
        <p className="text-sm text-gray-500 mt-1">
          Regenerated every 60 s via{" "}
          <span className="font-mono bg-amber-500 text-white px-1.5 py-0.5 rounded text-xs">ISR</span>
          {" "}— <code className="text-xs">revalidate = 60</code>
        </p>
      </div>
      <div className="space-y-4">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-xl border border-gray-200 bg-white p-5 space-y-3"
          >
            <h2 className="font-semibold text-base leading-snug">{post.title}</h2>
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{post.body}</p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-3 text-xs text-gray-600 shrink-0">
                <span>👍 {post.reactions.likes}</span>
                <span>👎 {post.reactions.dislikes}</span>
                <span>👁 {post.views}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
