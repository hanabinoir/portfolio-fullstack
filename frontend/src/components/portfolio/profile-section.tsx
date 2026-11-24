import Image from "next/image";
import type { LanguageCode, ProfileResponse } from "@/types/api";
import { messages } from "@/lib/i18n";

interface ProfileSectionProps {
  locale: LanguageCode;
  profile: ProfileResponse | null;
  failed: boolean;
}

export function ProfileSection({ locale, profile, failed }: ProfileSectionProps) {
  const text = messages[locale];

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
          <div className="profile-grid">
            <div className="profile-copy">
              {profile.headline && (
                <p className="profile-headline">{profile.headline}</p>
              )}
              <h3 className="profile-name">
                {profile.display_name ?? text.profileHeading}
              </h3>
              {profile.summary && (
                <p className="lead profile-summary">{profile.summary}</p>
              )}
              {profile.links.length > 0 && (
                <nav className="profile-links" aria-label={text.professionalLinks}>
                  {profile.links.map((link) => (
                    <a
                      key={`${link.link_type}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.label}
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  ))}
                </nav>
              )}
            </div>
            {profile.profile_picture_url && (
              <Image
                className="profile-image"
                src={profile.profile_picture_url}
                alt={profile.display_name ?? ""}
                width={180}
                height={180}
                unoptimized
              />
            )}
          </div>
          {profile.spoken_languages.length > 0 && (
            <div className="spoken-languages">
              <span className="label">{text.spokenLanguages}</span>
              <ul className="inline-list">
                {profile.spoken_languages.map((language) => (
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
          )}
        </>
      ) : (
        <p className="empty-state">{text.noProfile}</p>
      )}
    </section>
  );
}