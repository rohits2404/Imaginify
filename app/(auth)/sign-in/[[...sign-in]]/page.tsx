import { SignIn } from "@clerk/nextjs";
import React, { Suspense } from "react";

const SignInPage = () => {
    return (
        <Suspense>
            <SignIn />
        </Suspense>
    );
};

export default SignInPage;
