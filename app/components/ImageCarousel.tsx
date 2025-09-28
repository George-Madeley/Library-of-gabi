import {
  DetailedHTMLProps,
  ImgHTMLAttributes,
  ReactNode,
  useState,
} from "react";
import Image from "~/components/Image";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import { Box, BoxProps, IconButton } from "@mui/material";

interface ImageCarouselProps extends BoxProps {
  imgs: DetailedHTMLProps<
    ImgHTMLAttributes<HTMLImageElement>,
    HTMLImageElement
  >[];
  fallback: ReactNode;
  errorElement: ReactNode;
}

export default function ImageCarousel(props: ImageCarouselProps) {
  const { fallback, errorElement, imgs, ...boxProps } = props;

  const [index, setIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  return (
    <Box {...boxProps} sx={{ ...boxProps.sx, position: "relative" }}>
      <IconButton
        loading={loading}
        sx={{
          position: "absolute",
          top: "50%",
          left: 0,
        }}
        onClick={() =>
          setIndex((prev) => {
            if (imgs.length) {
              return prev === 0 ? imgs.length - 1 : prev - 1;
            }
            return 0;
          })
        }
      >
        <KeyboardArrowLeftIcon />
      </IconButton>
      <Image
        fallback={fallback}
        errorElement={errorElement}
        {...imgs[index]}
        style={{
          ...imgs[index].style,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          objectPosition: "center",
        }}
        onLoading={setLoading}
      />
      <IconButton
        loading={loading}
        sx={{
          position: "absolute",
          top: "50%",
          right: 0,
        }}
        onClick={() =>
          setIndex((prev) => {
            if (imgs.length) {
              return prev === imgs.length - 1 ? 0 : prev + 1;
            }
            return 0;
          })
        }
      >
        <KeyboardArrowRightIcon />
      </IconButton>
    </Box>
  );
}
