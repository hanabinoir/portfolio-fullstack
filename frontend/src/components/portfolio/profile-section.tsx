import Image from "next/image";
import Link from "next/link";
import type { LanguageCode, ProfileResponse, SkillResponse } from "@/types/api";
import { messages } from "@/lib/i18n";
import { roleSkillDomains } from "@/components/portfolio/portfolio-format";
import {
  profileLinkIconSrc,
  sortedProfileLinks,
} from "@/components/portfolio/profile-links";
import { sortSkillsByExperience } from "@/components/portfolio/portfolio-skills";

interface ProfileSectionProps {
  locale: LanguageCode;
  profile: ProfileResponse | null;
  skills: SkillResponse[];
  failed: boolean;
}

const PROFILE_AVATAR_SRC = "/images/avatar.png";

function hrefWithLang(path: string, lang: LanguageCode): string {
  if (lang === "en") return path;
  return `${path}?lang=${lang}`;
}

function highlightedSkillsForRole(
  skills: SkillResponse[],
  roleKey: string,
): SkillResponse[] {
  const domains = roleSkillDomains[roleKey];
  if (!domains) return [];

  const matched = skills.filter(
    (skill) =>
      skill.domain &&
      domains.includes(skill.domain) &&
      skill.is_featured &&
      skill.proficiency_level !== "beginner",
  );

  if (matched.length > 0) {
    return sortSkillsByExperience(matched).slice(0, 8);
  }

  return sortSkillsByExperience(
    skills.filter((skill) => skill.domain && domains.includes(skill.domain)),
  ).slice(0, 6);
}

export function ProfileSection({
  locale,
  profile,
  skills,
  failed,
}: ProfileSectionProps) {
  const text = messages[locale];
  const roles = profile?.roles ?? [];
  const profileLinks = sortedProfileLinks(profile?.links);
  const spokenLanguages = profile?.spoken_languages ?? [];
  const sortedRoles = [...roles].sort((a, b) => a.order - b.order);

  return (
    <section
      id="profile"
      className="section-card profile-section"
      aria-labelledby="profile-heading"
    >
      <div className="section-heading">
        <div>
          <span className="label">{text.sections.profile.subtitle}</span>
          <h2 id="profile-heading">{text.profileHeading}</h2>
        </div>
        <span className="section-index">01 / 03</span>
      </div>
      {failed ? (
        <p className="error-message" role="alert">
          {text.loadError}
        </p>
      ) : profile ? (
        <>
          {profile.content_language !== locale && (
            <p className="fallback-note">{text.englishFallback}</p>
          )}

          <div className="profile-panel profile-basics" aria-labelledby="profile-basics-heading">
            <h3 id="profile-basics-heading" className="profile-panel-title">
              {text.profileBasicsHeading}
            </h3>
            <div className="profile-grid">
              <div className="profile-copy">
                <p className="profile-name">{profile.display_name ?? text.profileHeading}</p>
                {profile.summary ? (
                  <p className="lead profile-summary">{profile.summary}</p>
                ) : null}
              </div>
              <div className="profile-aside">
                <Image
                  className="profile-image"
                  src={PROFILE_AVATAR_SRC}
                  alt={profile.display_name ?? ""}
                  width={180}
                  height={180}
                  priority
                />
                {profileLinks.length > 0 ? (
                  <nav className="profile-social-links" aria-label={text.professionalLinks}>
                    {profileLinks.map((link) => {
                      const iconSrc = profileLinkIconSrc(link.link_type);

                      return (
                        <a
                          key={link.id ?? `${link.link_type}-${link.url}`}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={link.label}
                          className={iconSrc ? undefined : "profile-social-text-link"}
                        >
                          {iconSrc ? (
                            <Image
                              src={iconSrc}
                              alt=""
                              width={28}
                              height={28}
                              className="profile-social-icon"
                            />
                          ) : (
                            <span>{link.label}</span>
                          )}
                        </a>
                      );
                    })}
                  </nav>
                ) : null}
              </div>
            </div>
            {spokenLanguages.length > 0 ? (
              <div className="spoken-languages profile-basics-languages">
                <span className="label">{text.spokenLanguages}</span>
                <ul className="inline-list">
                  {spokenLanguages.map((language) => (
                    <li key={language.language_name}>
                      {language.language_name}
                      <span className="muted-detail">
                        {" "}
                        /{" "}
                        {text.proficiency[language.proficiency_level] ??
                          language.proficiency_level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {sortedRoles.length > 0 ? (
            <div
              className="profile-panel profile-focus"
              aria-labelledby="profile-focus-heading"
            >
              <h3 id="profile-focus-heading" className="profile-panel-title">
                {text.profileFocusHeading}
              </h3>
              <div className="profile-focus-list">
                {sortedRoles.map((role) => {
                  const highlighted = highlightedSkillsForRole(skills, role.key);

                  return (
                    <article className="profile-focus-card" key={role.key}>
                      <h4 className="profile-focus-headline">{role.label}</h4>
                      {role.summary ? (
                        <p className="lead profile-focus-summary">{role.summary}</p>
                      ) : null}
                      {highlighted.length > 0 ? (
                        <div className="profile-focus-skills">
                          <span className="label">{text.roleHighlights}</span>
                          <ul className="inline-list featured-skills">
                            {highlighted.map((skill) => (
                              <li key={skill.id}>{skill.display_name}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
              {skills.length > 0 ? (
                <Link className="profile-skills-link" href={hrefWithLang("/skills", locale)}>
                  {text.viewAllSkills}
                  <span aria-hidden="true"> →</span>
                </Link>
              ) : null}
            </div>
          ) : profile.headline ? (
            <div className="profile-panel profile-focus">
              <p className="profile-headline">{profile.headline}</p>
              {profile.summary ? (
                <p className="lead profile-summary">{profile.summary}</p>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <p className="empty-state">{text.noProfile}</p>
      )}
    </section>
  );
}