import { CustomLeva } from "@/components/CustomLeva";
import { GitHub } from "@/components/GitHub";
import { StepSequencer } from "@/components/StepSequencer";
import { Title } from "@/components/Title";

export default function Home() {
  return (
    <main>
      <GitHub />
      <Title />
      <CustomLeva />
      <StepSequencer />
    </main>
  );
}
