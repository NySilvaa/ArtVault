// IMPORTAÇÕES DO NEXT JS
import { Metadata } from 'next';

// COMPONENTES
import LoginConfigComponent from '@/components/LoginComponent';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: "Log In - Art Vault",
  description: "Log In Now and Check Out Our Profile Panel",
};

export default async function LoginPage(){
  const cookie = await cookies();
  const emailUser = cookie.get("emailSignUp")?.value || "";

  return (<>
    <LoginConfigComponent email={emailUser} />
  </>);
}