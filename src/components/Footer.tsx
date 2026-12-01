import { ROUTES } from "@/lib/constants";
import { about, person, social } from "@/resources";
import { IconButton, Row, SmartLink, Text } from "@once-ui-system/core";
import styles from "./Footer.module.scss";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Row
      as="footer"
      fillWidth
      padding="8"
      horizontal="center"
      s={{ direction: "column" }}
    >
      <Row
        className={styles.mobile}
        maxWidth="m"
        paddingY="8"
        paddingX="16"
        gap="16"
        horizontal="between"
        vertical="center"
        s={{
          direction: "column",
          horizontal: "center",
        }}
      >
        <Text variant="body-default-s" onBackground="neutral-strong">
          <Text onBackground="neutral-weak">© {currentYear} /</Text>
          <Text onBackground="neutral-weak">
            {" "}
            Build your portfolio with{" "}
            <SmartLink href="https://farukh.me" aria-label="Farukh Saifi">
              Farukh Saifi 🧑🏻‍💻
            </SmartLink>
          </Text>
        </Text>
        <Row gap="16" data-analytics-contact="footer">
          {about.calendar.display && (
            <IconButton
              href={about.calendar.link}
              icon="calendar"
              tooltip="Schedule a call"
              size="s"
              variant="ghost"
              aria-label="Schedule a call"
            />
          )}
          {social.map(
            (item) =>
              item.link && (
                <IconButton
                  key={item.name}
                  href={item.link}
                  icon={item.icon}
                  tooltip={item.name}
                  size="s"
                  variant="ghost"
                  aria-label={item.name}
                />
              ),
          )}
        </Row>
      </Row>
      <Row
        hide
        s={{ hide: false }}
        style={{
          height: "5.5rem",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      />
    </Row>
  );
};
