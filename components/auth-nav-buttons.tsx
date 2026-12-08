"use client";

import {
  Show,
  SignInButton,
  SignOutButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function AuthNavButtons() {
  return (
    <>
      <Show when="signed-out">
        <SignInButton>
          <Button variant="outline">Sign in</Button>
        </SignInButton>
        <SignUpButton>
          <Button>Sign up</Button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
        <SignOutButton>
          <Button variant="outline">Sign out</Button>
        </SignOutButton>
      </Show>
    </>
  );
}
