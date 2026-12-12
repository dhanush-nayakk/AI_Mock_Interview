import { SignIn } from '@clerk/nextjs';
import AuthShell from '../../_components/AuthShell';

export default function Page() {
  return (
    <AuthShell>
      <SignIn />
    </AuthShell>
  );
}
