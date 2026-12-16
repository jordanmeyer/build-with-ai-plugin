import { resume, type ResumeLink } from './resume';
import site from './site.json';
import './resume.css';

function Link({ link }: { link: ResumeLink }) {
  const external = /^https?:\/\//i.test(link.href);
  return <a href={link.href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>{link.label}</a>;
}

export function App() {
  return <main className="resume">
    <header className="resume-header">
      <div className="resume-intro">
        <h1>{site.name}</h1>
        {site.tagline && <p className="lead">{site.tagline}</p>}
        {resume.featuredWork && <p className="resume-feature"><Link link={resume.featuredWork} /></p>}
        {resume.location || resume.contacts?.length ? <address>
          {resume.location && <span>{resume.location}</span>}
          {resume.contacts?.map(link => <Link key={link.href} link={link} />)}
        </address> : null}
        {resume.profiles?.length ? <nav aria-label="Profiles and portfolio" className="resume-profiles">
          {resume.profiles.map(link => <Link key={link.href} link={link} />)}
        </nav> : null}
      </div>
      {resume.portrait && <img className="resume-portrait" src={resume.portrait} alt="" width="112" height="112" />}
    </header>
    {resume.sections.map((section, index) => <section key={index} className="resume-section">
      <h2>{section.title}</h2>
      <div>{section.entries.map((entry, i) => <div key={i} className="resume-entry" id={entry.id} tabIndex={entry.id ? -1 : undefined}>
        {entry.organization && <p className="resume-organization">{entry.organization}</p>}
        {(entry.title || entry.date) && <div className="resume-role">
          {entry.title && <h3>{entry.title}</h3>}
          {entry.date && <p className="resume-date">{entry.date}</p>}
        </div>}
        {entry.detail && <p className="resume-detail">{entry.detail}</p>}
        {entry.paragraphs?.map((p, j) => <p key={j}>{p}</p>)}
        {entry.bullets?.length ? <ul>{entry.bullets.map((item, j) => {
          const bullet = typeof item === 'string' ? { text: item } : item;
          return <li key={j} id={bullet.id} tabIndex={bullet.id ? -1 : undefined}>
            {bullet.text}{bullet.link && <> <Link link={bullet.link} /></>}
          </li>;
        })}</ul> : null}
        {entry.link && <p><Link link={entry.link} /></p>}
      </div>)}</div>
    </section>)}
  </main>;
}
