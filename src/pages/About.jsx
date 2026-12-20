import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function About() {
  const { t } = useTranslation();

  return (
    <main className="about-page">
      <section className="section about-hero">
        <h1>{t("nav.about")}</h1>
        <p className="about-lead">{t("about.lead")}</p>
      </section>

      <section className="section about-grid">
        <motion.article
          className="about-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>{t("about.missionTitle")}</h2>
          <p>{t("about.missionText")}</p>
        </motion.article>
        <motion.article
          className="about-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <h2>{t("about.dataTitle")}</h2>
          <p>{t("about.dataDestinations")}</p>
          <p>{t("about.dataCountries")}</p>
          <p>{t("about.dataPhotos")}</p>
          <p>
            <a href="https://science.nasa.gov/svs/black-marble-2016/">
              Black Marble 2016 · NASA Earth Observatory / Joshua Stevens ·
              Suomi NPP VIIRS
            </a>
          </p>
          <p>{t("about.dataMoney")}</p>
        </motion.article>
        <motion.article
          className="about-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <h2>{t("about.privacyTitle")}</h2>
          <p>{t("about.privacyText")}</p>
        </motion.article>
        <motion.article
          className="about-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <h2>{t("about.limitTitle")}</h2>
          <p>{t("about.limitText")}</p>
        </motion.article>
      </section>

      <section className="section about-cta">
        <Link to="/" className="place-button">
          {t("about.cta")}
        </Link>
      </section>
    </main>
  );
}

export default About;
