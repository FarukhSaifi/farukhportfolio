import { HIRE_CONSULT_CTA } from "@/lib/constants";
import { about, person } from "@/resources";
import { Button, Column, Heading, Row, Text } from "@once-ui-system/core";

/**
 * Hire / consult CTA block for work and blog detail pages.
 * Primary: Schedule a call (Cal.com). Secondary: email.
 */
export function HireConsultCta() {
  return (
    <Column
      fillWidth
      gap="16"
      paddingY="32"
      horizontal="center"
      align="center"
      data-analytics-section={HIRE_CONSULT_CTA.SECTION_ID}
      data-analytics-section-name={HIRE_CONSULT_CTA.SECTION_NAME}
      data-analytics-contact="hire"
    >
      <Heading as="h2" variant="heading-strong-l" align="center">
        {HIRE_CONSULT_CTA.HEADING}
      </Heading>
      <Text variant="body-default-m" onBackground="neutral-weak" align="center" style={{ maxWidth: "36rem" }}>
        {HIRE_CONSULT_CTA.DESCRIPTION}
      </Text>
      <Row gap="12" wrap horizontal="center" paddingTop="8">
        {about.calendar.display && (
          <Button
            href={about.calendar.link}
            data-analytics-cta={HIRE_CONSULT_CTA.PRIMARY_CTA_ID}
            size="m"
            weight="default"
            prefixIcon="calendar"
          >
            {HIRE_CONSULT_CTA.PRIMARY_LABEL}
          </Button>
        )}
        <Button
          href={`mailto:${person.email}`}
          data-analytics-cta={HIRE_CONSULT_CTA.SECONDARY_CTA_ID}
          variant="secondary"
          size="m"
          weight="default"
          prefixIcon="email"
        >
          {HIRE_CONSULT_CTA.SECONDARY_LABEL}
        </Button>
      </Row>
    </Column>
  );
}
