import { Link } from 'react-router-dom';
import { AtSign, Camera, Mail, MapPin, MessageCircle, Phone, Play } from 'lucide-react';
import './Footer.css';

const currentYear = new Date().getFullYear();

/* `to: null` marks a page that does not exist yet, so it renders as plain text
   instead of a link that would go nowhere. */
const shopLinks = [
  { label: 'All Products', to: '/products' },
  { label: 'Shoes', to: '/shoes' },
  { label: 'Clothes', to: '/clothes' },
  { label: 'Watches', to: '/watches' },
  { label: 'Beauty Products', to: '/beauty' },
];

const supportLinks = [
  { label: 'Customer Support', to: null },
  { label: 'Help Center', to: null },
  { label: 'Shipping & Returns', to: null },
  { label: 'Track Your Order', to: null },
];

const legalLinks = [
  { label: 'Privacy Policy', to: null },
  { label: 'Terms and Conditions', to: null },
];

const socialLinks = [
  { label: 'Facebook', icon: MessageCircle },
  { label: 'Instagram', icon: Camera },
  { label: 'Twitter', icon: AtSign },
  { label: 'YouTube', icon: Play },
];

function FooterLink({ label, to }) {
  if (!to) {
    return (
      <span className="footer__link is-placeholder" title="Coming soon">
        {label}
      </span>
    );
  }

  return (
    <Link to={to} className="footer__link">
      {label}
    </Link>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__grid">
        <div className="footer__column footer__column--brand">
          <h3 className="footer__heading">About UDYVEXA</h3>
          <p className="footer__text">
            UDYVEXA brings together footwear, fashion, eyewear, skincare and everyday tech in one
            curated store. Quality picks, fair prices and a shopping experience built around you.
          </p>

          <div className="footer__social">
            {socialLinks.map(({ label, icon: Icon }) => (
              <span key={label} className="footer__social-link" title={`${label} (coming soon)`}>
                <Icon size={17} />
                <span className="footer__sr-only">{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="footer__column">
          <h3 className="footer__heading">Shop</h3>
          <ul className="footer__list">
            {shopLinks.map((link) => (
              <li key={link.label}>
                <FooterLink {...link} />
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__heading">Customer Support</h3>
          <ul className="footer__list">
            {supportLinks.map((link) => (
              <li key={link.label}>
                <FooterLink {...link} />
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__column">
          <h3 className="footer__heading">Contact</h3>
          <ul className="footer__list footer__list--contact">
            <li>
              <Mail size={15} />
              support@udyvexa.com
            </li>
            <li>
              <Phone size={15} />
              +1 (555) 010-2030
            </li>
            <li>
              <MapPin size={15} />
              24 Market Street, Suite 300
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bar">
        <p className="footer__copyright">
          &copy; {currentYear} UDYVEXA. All rights reserved.
        </p>

        <div className="footer__legal">
          {legalLinks.map((link) => (
            <FooterLink key={link.label} {...link} />
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
