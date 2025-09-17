'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS } from '@/lib/design-tokens';
import { typography, TYPOGRAPHY_SCALE } from '@/lib/typography-system';
import Link from 'next/link';
import { Facebook, Twitter, Instagram, Linkedin, Youtube, Mail, Phone, MapPin } from 'lucide-react';

interface FooterProps {
  variant?: 'default' | 'minimal' | 'elevated' | 'transparent';
  height?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

export const Footer: React.FC<FooterProps> = ({
  variant = 'default',
  height = 'md',
  className,
  children,
}) => {
  const heightStyles = {
    sm: 'py-8',
    md: 'py-12',
    lg: 'py-16',
  };

  const variantStyles = {
    default: 'bg-gray-900 text-white',
    minimal: 'bg-gray-50 text-gray-700',
    elevated: 'bg-white text-gray-700 border-t border-gray-200 shadow-sm',
    transparent: 'bg-transparent text-gray-700',
  };

  return (
    <footer
      className={cn(
        'w-full',
        heightStyles[height],
        variantStyles[variant],
        className
      )}
      style={{
        boxShadow: variant === 'elevated' ? SHADOWS.sm : 'none',
      }}
    >
      <div
        className="container mx-auto px-4"
        style={{
          padding: `0 ${SPACING.lg}px`,
        }}
      >
        {children}
      </div>
    </footer>
  );
};

interface FooterBrandProps {
  logo?: React.ReactNode;
  title?: string;
  description?: string;
  href?: string;
  className?: string;
}

export const FooterBrand: React.FC<FooterBrandProps> = ({
  logo,
  title = 'نیازفایندر',
  description,
  href = '/',
  className,
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      <Link
        href={href}
        className="flex items-center gap-3 hover:opacity-80 transition-opacity duration-200"
      >
        {logo && (
          <div className="flex-shrink-0 w-10 h-10">
            {logo}
          </div>
        )}
        
        <h3
          className="font-bold"
          style={{
            ...typography.TYPOGRAPHY_SCALE['heading-lg'],
          }}
        >
          {title}
        </h3>
      </Link>
      
      {description && (
        <p
          className="text-gray-400 max-w-md"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-md'],
          }}
        >
          {description}
        </p>
      )}
    </div>
  );
};

interface FooterLinksProps {
  title: string;
  links: Array<{
    label: string;
    href: string;
    external?: boolean;
  }>;
  className?: string;
}

export const FooterLinks: React.FC<FooterLinksProps> = ({
  title,
  links,
  className,
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      <h4
        className="font-semibold"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-sm'],
        }}
      >
        {title}
      </h4>
      
      <ul className="space-y-2">
        {links.map((link, index) => (
          <li key={index}>
            <Link
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="text-gray-400 hover:text-white transition-colors duration-200"
              style={{
                ...typography.TYPOGRAPHY_SCALE['body-sm'],
              }}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

interface FooterContactProps {
  title: string;
  items: Array<{
    icon: React.ReactNode;
    label: string;
    value: string;
    href?: string;
  }>;
  className?: string;
}

export const FooterContact: React.FC<FooterContactProps> = ({
  title,
  items,
  className,
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      <h4
        className="font-semibold"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-sm'],
        }}
      >
        {title}
      </h4>
      
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-3">
            <div className="flex-shrink-0 w-5 h-5 text-gray-400 mt-0.5">
              {item.icon}
            </div>
            
            <div className="flex flex-col">
              <span
                className="text-gray-400 text-sm"
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                {item.label}
              </span>
              
              {item.href ? (
                <Link
                  href={item.href}
                  className="text-white hover:text-gray-300 transition-colors duration-200"
                  style={{
                    ...typography.TYPOGRAPHY_SCALE['body-sm'],
                  }}
                >
                  {item.value}
                </Link>
              ) : (
                <span
                  className="text-white"
                  style={{
                    ...typography.TYPOGRAPHY_SCALE['body-sm'],
                  }}
                >
                  {item.value}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

interface FooterSocialProps {
  title: string;
  links: Array<{
    icon: React.ReactNode;
    href: string;
    label: string;
  }>;
  className?: string;
}

export const FooterSocial: React.FC<FooterSocialProps> = ({
  title,
  links,
  className,
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      <h4
        className="font-semibold"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-sm'],
        }}
      >
        {title}
      </h4>
      
      <div className="flex items-center gap-3">
        {links.map((link, index) => (
          <Link
            key={index}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-md transition-colors duration-200"
            title={link.label}
          >
            {link.icon}
          </Link>
        ))}
      </div>
    </div>
  );
};

interface FooterNewsletterProps {
  title: string;
  description?: string;
  placeholder?: string;
  buttonText?: string;
  onSubmit?: (email: string) => void;
  className?: string;
}

export const FooterNewsletter: React.FC<FooterNewsletterProps> = ({
  title,
  description,
  placeholder = 'ایمیل خود را وارد کنید',
  buttonText = 'عضویت',
  onSubmit,
  className,
}) => {
  const [email, setEmail] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(email);
    setEmail('');
  };

  return (
    <div className={cn('space-y-4', className)}>
      <h4
        className="font-semibold"
        style={{
          ...typography.TYPOGRAPHY_SCALE['heading-sm'],
        }}
      >
        {title}
      </h4>
      
      {description && (
        <p
          className="text-gray-400"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
          }}
        >
          {description}
        </p>
      )}
      
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
          }}
          required
        />
        
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
          }}
        >
          {buttonText}
        </button>
      </form>
    </div>
  );
};

interface FooterBottomProps {
  copyright?: string;
  links?: Array<{
    label: string;
    href: string;
  }>;
  className?: string;
}

export const FooterBottom: React.FC<FooterBottomProps> = ({
  copyright = '© 2024 نیازفایندر. تمامی حقوق محفوظ است.',
  links = [],
  className,
}) => {
  return (
    <div
      className={cn(
        'border-t border-gray-800 pt-8 mt-8',
        className
      )}
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <p
          className="text-gray-400 text-sm"
          style={{
            ...typography.TYPOGRAPHY_SCALE['body-sm'],
          }}
        >
          {copyright}
        </p>
        
        {links.length > 0 && (
          <div className="flex items-center gap-6">
            {links.map((link, index) => (
              <Link
                key={index}
                href={link.href}
                className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
                style={{
                  ...typography.TYPOGRAPHY_SCALE['body-sm'],
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Default footer with all sections
interface DefaultFooterProps {
  brand?: {
    logo?: React.ReactNode;
    title?: string;
    description?: string;
  };
  links?: {
    company: Array<{ label: string; href: string }>;
    support: Array<{ label: string; href: string }>;
    legal: Array<{ label: string; href: string }>;
  };
  contact?: {
    address?: string;
    phone?: string;
    email?: string;
  };
  social?: Array<{
    icon: React.ReactNode;
    href: string;
    label: string;
  }>;
  newsletter?: {
    title?: string;
    description?: string;
    onSubmit?: (email: string) => void;
  };
  className?: string;
}

export const DefaultFooter: React.FC<DefaultFooterProps> = ({
  brand = {
    title: 'نیازفایندر',
    description: 'پلتفرم جامع نیازمندی‌ها و آگهی‌ها',
  },
  links = {
    company: [
      { label: 'درباره ما', href: '/about' },
      { label: 'تماس با ما', href: '/contact' },
      { label: 'فرصت‌های شغلی', href: '/careers' },
    ],
    support: [
      { label: 'مرکز راهنمایی', href: '/help' },
      { label: 'پشتیبانی', href: '/support' },
      { label: 'سوالات متداول', href: '/faq' },
    ],
    legal: [
      { label: 'قوانین و مقررات', href: '/terms' },
      { label: 'حریم خصوصی', href: '/privacy' },
      { label: 'کوکی‌ها', href: '/cookies' },
    ],
  },
  contact = {
    address: 'تهران، ایران',
    phone: '+98 21 1234 5678',
    email: 'info@needfinder.com',
  },
  social = [
    { icon: <Facebook className="w-4 h-4" />, href: '#', label: 'Facebook' },
    { icon: <Twitter className="w-4 h-4" />, href: '#', label: 'Twitter' },
    { icon: <Instagram className="w-4 h-4" />, href: '#', label: 'Instagram' },
    { icon: <Linkedin className="w-4 h-4" />, href: '#', label: 'LinkedIn' },
  ],
  newsletter = {
    title: 'عضویت در خبرنامه',
    description: 'از آخرین اخبار و رویدادها مطلع شوید',
  },
  className,
}) => {
  return (
    <Footer className={className}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <FooterBrand
          logo={brand.logo}
          title={brand.title}
          description={brand.description}
        />
        
        {/* Company Links */}
        <FooterLinks
          title="شرکت"
          links={links.company}
        />
        
        {/* Support Links */}
        <FooterLinks
          title="پشتیبانی"
          links={links.support}
        />
        
        {/* Contact */}
        <FooterContact
          title="تماس با ما"
          items={[
            { icon: <MapPin className="w-4 h-4" />, label: 'آدرس', value: contact.address || '' },
            { icon: <Phone className="w-4 h-4" />, label: 'تلفن', value: contact.phone || '', href: `tel:${contact.phone}` },
            { icon: <Mail className="w-4 h-4" />, label: 'ایمیل', value: contact.email || '', href: `mailto:${contact.email}` },
          ]}
        />
      </div>
      
      {/* Newsletter */}
      <div className="mt-12 pt-8 border-t border-gray-800">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <FooterNewsletter
            title={newsletter.title || 'عضویت در خبرنامه'}
            description={newsletter.description}
            onSubmit={newsletter.onSubmit}
          />
          
          <FooterSocial
            title="شبکه‌های اجتماعی"
            links={social}
          />
        </div>
      </div>
      
      {/* Bottom */}
      <FooterBottom
        links={links.legal}
      />
    </Footer>
  );
};

// Export all components
export {
};
