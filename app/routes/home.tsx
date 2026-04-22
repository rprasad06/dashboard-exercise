import type { Route } from "./+types/home";
import { Dashboard } from "../dashboard/dashboard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Laminar KPI Dashboard" },
    { name: "description", content: "Laminar KPI Dashboard" },
  ];
}

export default function Home() {
  return <Dashboard />;
}
