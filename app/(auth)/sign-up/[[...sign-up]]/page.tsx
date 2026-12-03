import { SignUp } from "@clerk/nextjs";
import React, { Suspense } from "react";

const SignUpPage = () => {
    return (
        <Suspense>
            <SignUp />
        </Suspense>
    );
};

export default SignUpPage;
