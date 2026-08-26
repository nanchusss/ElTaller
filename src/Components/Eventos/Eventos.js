import React, { useEffect } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import imagen1 from "./images/evento1.jpeg";
import imagen2 from "./images/evento2.png";
import imagen3 from "./images/evento3.png";
import { Helmet } from "react-helmet";

/* SECTION */

const Section = styled.section`
  background-color: #fff9f0;
  padding: 2.2rem 1rem 2.8rem;
  text-align: center;

  @media (min-width: 768px) {
    padding: 4rem 2rem;
  }
`;

/* TITLES */

const Title = styled.h2`
  font-size: clamp(2rem, 9.5vw, 3.2rem);
  color: #5a7263;
  margin-bottom: 0.65rem;
  font-family: "Playfair Display", serif;
  letter-spacing: 0.01em;
  text-transform: none;
  line-height: 1.08;
  text-wrap: balance;
`;

const SubText = styled.p`
  max-width: 800px;
  margin: 0 auto 1.6rem auto;
  color: #6d6762;
  font-size: clamp(0.98rem, 4.2vw, 1.1rem);

  @media (min-width: 768px) {
    margin-bottom: 3rem;
  }
`;

/* CARDS */

const CardsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  max-width: 1200px;
  margin: 0 auto 2rem auto;

  @media (min-width: 768px) {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2.5rem;
    margin-bottom: 4rem;
  }
`;

const Card = styled.div`
  background-color: #fff;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-6px);
  }
`;

const CardImage = styled.img`
  width: 100%;
  height: 250px;
  object-fit: cover;
`;

const CardContent = styled.div`
  padding: 1.2rem 1.05rem 1.25rem;
  text-align: left;

  @media (min-width: 768px) {
    padding: 2rem;
  }
`;

const CardTitle = styled.h3`
  color: #5a7263;
  font-size: 1.5rem;
  margin-bottom: 0.75rem;
  font-family: "Playfair Display", serif;
`;

const CardText = styled.p`
  color: #6d6762;
  font-size: 1.05rem;
  line-height: 1.6;
`;

/* 🔥 BLOQUE CLAVE (VENTA REAL) */

const InfoBox = styled.div`
  background: white;
  border-radius: 20px;
  padding: 1.3rem 1.05rem;
  max-width: 800px;
  margin: 0 auto 2rem auto;
  text-align: left;
  box-shadow: 0 6px 18px rgba(0,0,0,0.06);

  @media (min-width: 768px) {
    padding: 2.2rem;
    margin-bottom: 3rem;
  }
`;

const InfoTitle = styled.h3`
  font-size: clamp(1.28rem, 6.2vw, 1.6rem);
  color: #5a7263;
  margin-bottom: 1rem;
  font-family: "Playfair Display", serif;
`;

const InfoText = styled.p`
  color: #6d6762;
  font-size: 1rem;
  margin-bottom: 0.6rem;
`;

/* CTA */

const CTAButton = styled.a`
  display: inline-block;
  background-color: #f0b65b;
  color: white;
  margin-bottom: 40px;
  padding: 1rem 2.5rem;
  font-weight: bold;
  border-radius: 12px;
  text-decoration: none;
  font-size: 1.1rem;
  transition: background-color 0.3s ease;
  margin-top: 1rem;

  &:hover {
    background-color: #dc9333;
    color: white;
  }
`;

/* COMPONENT */

const Eventos = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("ca") ? "ca" : "es";

  const seo =
    lang === "ca"
      ? {
          title: "Esdeveniments de ceràmica a Vilanova del Vallès | A prop de Granollers",
          description:
            "Celebra aniversaris, esdeveniments o team building en un taller de ceràmica prop de Granollers, Mollet, Montornès i la Roca del Vallès.",
          locale: "ca_ES",
        }
      : {
          title: "Eventos y celebraciones en taller de cerámica | A 8 minutos de Granollers",
          description:
            "Celebra cumpleaños, eventos o team building en un taller de cerámica cerca de Granollers. Experiencias creativas para grupos.",
          locale: "es_ES",
        };

  useEffect(() => {
    document.title = seo.title;

    let descriptionTag = document.querySelector('meta[name="description"]');
    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.setAttribute("name", "description");
      document.head.appendChild(descriptionTag);
    }
    descriptionTag.setAttribute("content", seo.description);
  }, [seo.description, seo.title]);

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:locale" content={seo.locale} />
      </Helmet>

      <Section>
        <Title>{t("eventos.titulo")}</Title>

        <SubText>
          {t("eventos.subtexto")}
        </SubText>

        <CardsContainer>
          <Card>
            <CardImage src={imagen1} alt={t("eventos.alts.team")} />
            <CardContent>
              <CardTitle>{t("eventos.cards.team.title")}</CardTitle>
              <CardText>
                {t("eventos.cards.team.texto")}
              </CardText>
            </CardContent>
          </Card>

          <Card>
            <CardImage src={imagen2} alt={t("eventos.alts.celebraciones")} />
            <CardContent>
              <CardTitle>{t("eventos.cards.celebraciones.title")}</CardTitle>
              <CardText>
                {t("eventos.cards.celebraciones.texto")}
              </CardText>
            </CardContent>
          </Card>

          <Card>
            <CardImage src={imagen3} alt={t("eventos.alts.privados")} />
            <CardContent>
              <CardTitle>{t("eventos.cards.privados.title")}</CardTitle>
              <CardText>
                {t("eventos.cards.privados.texto")}
              </CardText>
            </CardContent>
          </Card>
        </CardsContainer>
 <CTAButton href="/contacto">
          {t("eventos.cta")}
        </CTAButton>

        {/* 🔥 BLOQUE QUE CONVIERTE */}
        <InfoBox>
          <InfoTitle>{t("eventos.infoTitle")}</InfoTitle>

          <InfoText>{t("eventos.info1")}</InfoText>
          <InfoText>{t("eventos.info2")}</InfoText>
          <InfoText>{t("eventos.info3")}</InfoText>
          <InfoText>{t("eventos.info4")}</InfoText>


          <InfoText style={{ marginTop: "1rem" }}>
            {t("eventos.infoFinal")}
          </InfoText>
        </InfoBox>

       
      </Section>
    </>
  );
};

export default Eventos;