import { ROUTES } from "@/lib/constants";
import { Button, Column, Heading, Text } from "@once-ui-system/core";

export default function NotFound() {
  return (
    <Column as="section" fill center paddingBottom="160" gap="m">
      <Text marginBottom="s" variant="display-strong-xl">
        404
      </Text>
      <Heading marginBottom="l" variant="display-default-xs">
        Page Not Found
      </Heading>
      <Text onBackground="neutral-weak" marginBottom="m">
        The page you are looking for does not exist.
      </Text>
      <Button href={ROUTES.HOME} variant="secondary" size="m" arrowIcon>
        Back to home
      </Button>
    </Column>
  );
}
