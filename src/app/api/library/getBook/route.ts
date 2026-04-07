import { NextRequest, NextResponse } from "next/server";

import { getBookByIsbn } from "~/actions/get-book";

export async function GET(request: NextRequest) {
  const result = await getBookByIsbn(request.nextUrl.searchParams.get("isbn"));

  return NextResponse.json(result, {
    status: result.error ? 400 : 200,
  });
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const result = await getBookByIsbn(formData.get("isbn"));

  return NextResponse.json(result, {
    status: result.error ? 400 : 200,
  });
}
