import { AboutMe } from "@/components/AboutMe";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Skills } from "@/components/Skills";
import { Timeline } from "@/components/Timeline";
import { getProfile, getProjects } from "@/lib/data";

export default async function Home() {
  const [profile, projects] = await Promise.all([getProfile(), getProjects()]);

  return (
    <>
      <Hero profile={profile} />
      <main>
        <AboutMe profile={profile}><Skills items={profile.skills} /></AboutMe>
        <Timeline id="education" title="Education" items={profile.education} />
        <Timeline id="experience" title="Experience" items={profile.experience} />
        <section className="projects band" id="project">
          <h2>Projects</h2>
          {projects.length > 0
            ? <ProjectGrid projects={projects} />
            : <p className="empty">The first project is on its way.</p>}
        </section>
      </main>
      <Contact profile={profile} />
    </>
  );
}
