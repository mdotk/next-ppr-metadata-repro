import type { Metadata } from "next";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await new Promise((resolve) => setTimeout(resolve, 50));
  return {
    title: `Post ${slug}`,
    description: `Metadata for ${slug}`,
    alternates: {
      canonical: `/posts/${slug}`,
    },
    openGraph: {
      title: `Post ${slug}`,
      description: `Metadata for ${slug}`,
      url: `/posts/${slug}`,
    },
  };
}

async function RuntimeMarker() {
  await new Promise((resolve) => setTimeout(resolve, 50));
  return <p>Runtime marker resolved</p>;
}

export async function generateStaticParams() {
  return [{ slug: "alpha" }];
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return (
    <main>
      <h1>Post {slug}</h1>
      <p>This static content should be present in the shell.</p>
      <Suspense fallback={<p>Loading runtime marker...</p>}>
        <RuntimeMarker />
      </Suspense>
    </main>
  );
}
