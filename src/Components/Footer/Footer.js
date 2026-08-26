// src/Components/Footer/Footer.js
import React from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

const FooterContainer = styled.footer`
  background: linear-gradient(180deg, #fffaf3 0%, #f3e8db 100%);
  padding: 2rem 1.2rem;
  text-align: center;
  font-size: 1.05rem;
  color: #645d57;
  border-top: 1px solid rgba(45, 91, 79, 0.14);
`;

const InstagramLink = styled.a`
  display: inline-block;
  margin-top: 0.45rem;
  color: #2d5b4f;
  text-decoration: none;
  font-weight: 700;

  &:hover {
    color: #d67646;
  }
`;

const Footer = () => {
  const { t } = useTranslation();

  return (
    <FooterContainer>
      <div>&copy; {new Date().getFullYear()} El Taller de Aguaymanto</div>
      <InstagramLink
        href="https://www.instagram.com/aguaymanto.es"
        target="_blank"
        rel="noopener noreferrer"
      >
        Instagram
      </InstagramLink>
      <div>{t("footer.contact")}: <a href="mailto:info@aguaymanto.es">info@aguaymanto.es</a></div>
    </FooterContainer>
  );
};

export default Footer;
