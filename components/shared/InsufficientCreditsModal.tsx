"use client";

import { useRouter } from "next/navigation";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "../ui/alert-dialog";
import Image from "next/image";

export const InsufficientCreditsModal = () => {
    const router = useRouter();

    return (
        <AlertDialog defaultOpen>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex-between">
                        <p className="p-16-semibold text-dark-400">
                            Insufficient Credits
                        </p>
                        <AlertDialogCancel
                            className="border-0 p-0 hover:bg-transparent"
                            onClick={() => router.push("/profile")}
                        >
                            <Image
                                src="/assets/icons/close.svg"
                                alt="credit coins"
                                width={24}
                                height={24}
                                className="cursor-pointer"
                            />
                        </AlertDialogCancel>
                    </div>

                    <Image
                        src="/assets/images/stacked-coins.png"
                        alt="credit coins"
                        width={462}
                        height={122}
                    />

                    <AlertDialogTitle className="p-24-bold text-dark-600">
                        Oops.... Looks Like You&#39;ve Run Out Of Free Credits!
                    </AlertDialogTitle>

                    <AlertDialogDescription className="p-16-regular py-3">
                        No Worries, Though - You Can Keep Enjoying Our Services
                        By Grabbing More Credits.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel
                        className="button w-full bg-purple-100 text-dark-400"
                        onClick={() => router.push("/profile")}
                    >
                        No, Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        className="button w-full bg-purple-gradient  bg-cover"
                        onClick={() => router.push("/credits")}
                    >
                        Yes, Proceed
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
