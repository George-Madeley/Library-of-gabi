import {
  type DetailedHTMLProps,
  type ImgHTMLAttributes,
  type ReactNode,
  useEffect,
  useState,
} from "react";

interface ImageProps
  extends DetailedHTMLProps<
    ImgHTMLAttributes<HTMLImageElement>,
    HTMLImageElement
  > {
  fallback: ReactNode;
  errorElement: ReactNode;
  onLoading?: (value: boolean) => void;
}

export default function Image(props: ImageProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const { fallback, errorElement, onLoading, ...imgProps } = props;

  useEffect(() => {
    if (props.src) {
      setLoading(true);
      onLoading && onLoading(true);
      setError(false);
    }
  }, []);

  return (
    <>
      {loading && fallback}
      <img
        {...imgProps}
        style={{
          ...imgProps.style,
          display: loading ? "none" : imgProps.style?.display,
        }}
        onLoad={() => {
          setLoading(false);
          onLoading && onLoading(false);
        }}
        onError={() => {
          setLoading(false);
          onLoading && onLoading(false);
          setError(true);
        }}
      />
      {error && !loading && props.errorElement}
    </>
  );
}
