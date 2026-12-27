import { type DesignConfig, renderTagSvg } from '@/lib/design';
export function TagPreview({
  design,
  className = '',
  enlarged = false,
}: {
  design: DesignConfig;
  className?: string;
  enlarged?: boolean;
}) {
  return (
    <div
      className={`tag-svg ${enlarged ? 'tag-svg-enlarged' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: renderTagSvg(design) }}
    />
  );
}
