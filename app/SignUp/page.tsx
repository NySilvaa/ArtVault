import SingUpComponent from "@/components/SignUpComponent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up - Art Vault",
  description: "Sign Up - Art Vault",
};

export default function SignUpPage() {
    return (<SingUpComponent />);
};