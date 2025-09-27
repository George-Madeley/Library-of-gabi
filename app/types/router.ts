import { data } from "react-router";

export type DataWithResponseInit<T> = ReturnType<typeof data<T>>;
