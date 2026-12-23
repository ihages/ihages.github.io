import {
  ChoiceField,
  ImageField,
  LinkField,
  ModuleFields,
  TextField,
} from '@hubspot/cms-components/fields';
import styles from './styles.module.css';

const fontOptions = [
  { value: 'arial', label: 'Arial', family: 'Arial, sans-serif' },
  { value: 'georgia', label: 'Georgia', family: 'Georgia, serif' },
  {
    value: 'times-new-roman',
    label: 'Times New Roman',
    family: '"Times New Roman", serif',
  },
  { value: 'verdana', label: 'Verdana', family: 'Verdana, sans-serif' },
  {
    value: 'courier-new',
    label: 'Courier New',
    family: '"Courier New", monospace',
  },
] as const;

const fontChoices: [string, string][] = fontOptions.map(({ value, label }) => [
  value,
  label,
]);

function getFontFamily(value: string | undefined) {
  // Older saved module instances may not have the newer font fields yet.
  return (
    fontOptions.find((option) => option.value === value)?.family ??
    fontOptions[2].family
  );
}

type ImageValue = {
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  loading?: 'disabled' | 'eager' | 'lazy';
};

type LinkValue = {
  url?: {
    href?: string;
  };
  open_in_new_tab?: boolean;
  no_follow?: boolean;
  sponsored?: boolean;
  user_generated_content?: boolean;
};

type CardProps = {
  fieldValues: {
    image: ImageValue;
    title: string;
    subtitle: string;
    description: string;
    titleFont?: string;
    subtitleFont?: string;
    descriptionFont?: string;
    secondaryActionLabel: string;
    secondaryActionLink: LinkValue;
    primaryActionLabel: string;
    primaryActionLink: LinkValue;
  };
};

function linkRel(link: LinkValue) {
  return [
    link.no_follow && 'nofollow',
    link.sponsored && 'sponsored',
    link.user_generated_content && 'ugc',
    link.open_in_new_tab && 'noopener noreferrer',
  ]
    .filter(Boolean)
    .join(' ');
}

function CardAction({
  label,
  link,
  variant,
}: {
  label: string;
  link: LinkValue;
  variant: 'primary' | 'secondary';
}) {
  if (!label || !link.url?.href) return null;

  return (
    <a
      className={`${styles.action} ${styles[variant]}`}
      href={link.url.href}
      target={link.open_in_new_tab ? '_blank' : undefined}
      rel={linkRel(link) || undefined}
    >
      {label}
    </a>
  );
}

export function Component({ fieldValues }: CardProps) {
  const imageLoading =
    fieldValues.image.loading === 'disabled'
      ? undefined
      : fieldValues.image.loading;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {fieldValues.image.src ? (
          <img
            className={styles.image}
            src={fieldValues.image.src}
            alt={fieldValues.image.alt || ''}
            width={fieldValues.image.width}
            height={fieldValues.image.height}
            loading={imageLoading}
          />
        ) : (
          <div className={styles.placeholder} aria-hidden="true">
            <svg viewBox="0 0 48 48" role="img">
              <rect x="7" y="8" width="34" height="32" rx="7" />
              <circle cx="17" cy="18" r="4" />
              <path d="m8 34 10-9 8 7 6-5 9 8" />
            </svg>
          </div>
        )}
      </div>

      <div className={styles.content}>
        {fieldValues.title && (
          <h2
            className={styles.title}
            style={{ fontFamily: getFontFamily(fieldValues.titleFont) }}
          >
            {fieldValues.title}
          </h2>
        )}
        {fieldValues.subtitle && (
          <p
            className={styles.subtitle}
            style={{ fontFamily: getFontFamily(fieldValues.subtitleFont) }}
          >
            {fieldValues.subtitle}
          </p>
        )}
        {fieldValues.description && (
          <p
            className={styles.description}
            style={{ fontFamily: getFontFamily(fieldValues.descriptionFont) }}
          >
            {fieldValues.description}
          </p>
        )}

        <div className={styles.actions}>
          <CardAction
            label={fieldValues.secondaryActionLabel}
            link={fieldValues.secondaryActionLink}
            variant="secondary"
          />
          <CardAction
            label={fieldValues.primaryActionLabel}
            link={fieldValues.primaryActionLink}
            variant="primary"
          />
        </div>
      </div>
    </article>
  );
}

const supportedLinkTypes = [
  'EXTERNAL',
  'CONTENT',
  'FILE',
  'EMAIL_ADDRESS',
  'BLOG',
] as const;

const emptyLink = {
  url: {
    content_id: null,
    type: 'EXTERNAL' as const,
    href: '',
  },
  open_in_new_tab: false,
  no_follow: false,
};

export const fields = (
  <ModuleFields>
    <ImageField
      name="image"
      label="Image"
      responsive={true}
      resizable={true}
      showLoading={true}
      default={{
        size_type: 'auto',
        src: '',
        alt: '',
        loading: 'lazy',
      }}
    />
    <TextField name="title" label="Title" default="Title" required={true} />
    <ChoiceField
      name="titleFont"
      label="Title font"
      choices={fontChoices}
      default="times-new-roman"
      display="select"
    />
    <TextField name="subtitle" label="Subtitle" default="Subtitle" />
    <ChoiceField
      name="subtitleFont"
      label="Subtitle font"
      choices={fontChoices}
      default="times-new-roman"
      display="select"
    />
    <TextField
      name="description"
      label="Description"
      default="More information about the topic will appear here."
    />
    <ChoiceField
      name="descriptionFont"
      label="Description font"
      choices={fontChoices}
      default="times-new-roman"
      display="select"
    />
    <TextField
      name="secondaryActionLabel"
      label="Secondary action label"
      default="Learn more"
    />
    <LinkField
      name="secondaryActionLink"
      label="Secondary action link"
      supportedTypes={[...supportedLinkTypes]}
      showAdvancedRelOptions={true}
      default={emptyLink}
    />
    <TextField
      name="primaryActionLabel"
      label="Primary action label"
      default="Get started"
    />
    <LinkField
      name="primaryActionLink"
      label="Primary action link"
      supportedTypes={[...supportedLinkTypes]}
      showAdvancedRelOptions={true}
      default={emptyLink}
    />
  </ModuleFields>
);

export const meta = {
  label: 'Card',
};
