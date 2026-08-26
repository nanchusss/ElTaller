// src/Components/Header/Header.js
import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../Botones/Botones";
import logo from "../Home/Images/ELTALLERLOGO.png";

const HeaderContainer = styled.header`
  background: rgba(255, 250, 243, 0.92);
  backdrop-filter: blur(8px);
  padding: 0.6rem 2.2rem;
  box-shadow: 0 8px 24px rgba(22, 22, 22, 0.08);
  border-bottom: 1px solid rgba(45, 91, 79, 0.08);
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const Nav = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.2rem;
  flex-wrap: wrap;
`;

const Logo = styled.img`
  height: 108px;
  object-fit: contain;

  @media (max-width: 768px) {
    height: 92px;
  }
`;

const LeftGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const LanguageWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;

  button {
    font-size: 1rem;
  }
`;

const MenuToggle = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  display: none;
  flex-direction: column;
  gap: 5px;
  padding: 5px;

  @media (max-width: 768px) {
    display: flex;
  }

  span {
    width: 30px;
    height: 3px;
    background: #2d5b4f;
    border-radius: 2px;
    transition: all 0.3s ease;
  }
`;


const MobileMenu = styled.div`
  display: ${(props) => (props.open ? "flex" : "none")};
  flex-direction: column;
  width: 100%;
  margin-top: 1rem;
  gap: 1.2rem;
  padding-top: 1rem;

  @media (max-width: 768px) {
    gap: 1.8rem;
    padding: 1.5rem 0;
    align-items: center;      /* 👈 PRO */
    text-align: center;       /* 👈 PRO */
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

const StyledLink = styled(NavLink)`
  text-decoration: none;
  color: #3f665b;
  font-weight: 650;
  font-size: 1.2rem;
  position: relative;
  padding-bottom: 4px;

  &.active {
    border-bottom: 2px solid #2d5b4f;
    color: #1f2f29;
  }

  &:hover {
    color: #1f2f29;
  }

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 0;
    height: 2px;
    width: 0%;
    background-color: #d67646;
    transition: width 0.3s ease;
  }

  &:hover::after {
    width: 100%;
  }
`;

const StyledLinkSmall = styled(StyledLink)`
  font-size: 1.05rem;
  color: #7f766f;

  &.active {
    color: #5d5550;
    border-bottom: 2px solid #7f766f;
  }
`;

const Header = () => {
  const { t } = useTranslation();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const toggleMenu = () => {
    setMenuAbierto(!menuAbierto);
  };

  return (
    <HeaderContainer>
      <Nav>

        {/* LOGO */}
        <NavLink to="/">
          <Logo src={logo} alt="El Taller Logo" />
        </NavLink>

        {/* LINKS DESKTOP */}
        <LeftGroup>
          <StyledLink to="/">{t("header.inicio")}</StyledLink>
          <StyledLink to="/experiencias-ceramica-granollers">{t("header.reserva")}</StyledLink>
          <StyledLink to="/contacto">{t("header.contacto")}</StyledLink>

          <StyledLink
            to="/eventos"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("header.eventos")}
          </StyledLink>

          <StyledLink to="/quienes-somos">
            {t("header.quienes")}
          </StyledLink>
          <StyledLinkSmall to="/regala-pinta-tu-ceramica-granollers">
            {t("header.regala")}
          </StyledLinkSmall>
        </LeftGroup>

        {/* DERECHA */}
        <LanguageWrapper>
          <LanguageSwitcher />
          <MenuToggle onClick={toggleMenu}>
  <span />
  <span />
  <span />
</MenuToggle>
        </LanguageWrapper>

        {/* MOBILE */}
        <MobileMenu open={menuAbierto}>
          <StyledLink to="/" onClick={() => setMenuAbierto(false)}>
            {t("header.inicio")}
          </StyledLink>
          <StyledLink to="/experiencias-ceramica-granollers" onClick={() => setMenuAbierto(false)}>
            {t("header.reserva")}
          </StyledLink>
          <StyledLink to="/contacto" onClick={() => setMenuAbierto(false)}>
            {t("header.contacto")}
          </StyledLink>
          <StyledLink
            to="/eventos"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuAbierto(false)}
          >
            {t("header.eventos")}
          </StyledLink>
          <StyledLink to="/quienes-somos" onClick={() => setMenuAbierto(false)}>
            {t("header.quienes")}
          </StyledLink>
          <StyledLink to="/regala-pinta-tu-ceramica-granollers" onClick={() => setMenuAbierto(false)}>
            {t("header.regala")}
          </StyledLink>
        </MobileMenu>
      </Nav>
    </HeaderContainer>
  );
};

export default Header;