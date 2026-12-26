import { ClientWords } from "@/components/home/client-words";
import { Hero } from "@/components/home/hero";
import { ProjectBuilder } from "@/components/home/project-builder";
import { Rooms } from "@/components/home/rooms";
import { Gallery, Stairs, Tower, Workshop } from "@/components/home/walk";
import { ClosingCta } from "@/components/layout/closing-cta";
import { StarHunt } from "@/components/studio/star-hunt";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (<><Hero /><Gallery /><Workshop /><Tower /><Stairs /><ClientWords /><ProjectBuilder /><ClosingCta /><Rooms /><StarHunt /></>);
}
