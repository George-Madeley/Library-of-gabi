import { Outlet, redirect } from "react-router";

export async function clientLoader() {
  return redirect("/library");
}

export default function Root() {
  return <Outlet />;
}
