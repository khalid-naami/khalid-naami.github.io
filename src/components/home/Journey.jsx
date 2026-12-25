import React from 'react';
import Section from '../common/Section';
import Timeline from '../Timeline';
import { useI18n } from '../../i18n/I18nContext';

function Journey() {
  const { t } = useI18n();
  return (
    <Section title={t.home.journey.title} className="rounded-[14px] mb-8">
      <Timeline />
    </Section>
  );
}

export default Journey; 