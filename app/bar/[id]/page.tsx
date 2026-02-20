import { bars } from "@/data/bars";
import BarProfileClient from "./BarProfileClient";

export function generateStaticParams() {
  return bars.map((bar) => ({ id: bar.id }));
}

export default function BarPage({ params }: { params: { id: string } }) {
  return <BarProfileClient />;
}
