import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type PageBannerProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  backHref?: string;
  className?: string;
  image?: { src: string; width: number; height: number };
};

const DEFAULT_IMAGE = {
  src: "/images/feed/hero.png",
  width: 647,
  height: 403,
};

export function PageBanner({
  title,
  subtitle,
  backHref,
  className,
  image = DEFAULT_IMAGE,
}: PageBannerProps) {
  return (
    <section className={className ? `page-banner ${className}` : "page-banner"}>
      <div className="feed-container page-banner-inner">
        <div className="page-banner-text">
          {backHref && (
            <Link href={backHref} className="page-banner-back">
              ← Volver
            </Link>
          )}
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          className="page-banner-image"
        />
      </div>
    </section>
  );
}
