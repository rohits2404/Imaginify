import qs from "qs";

export { cn } from "cn";

export const handleError = (error: unknown) => {
    if (error instanceof Error) {
        console.error(error.message);
        throw new Error(`Error: ${error.message}`);
    } else if (typeof error === "string") {
        console.error(error);
        throw new Error(`Error: ${error}`);
    } else {
        console.error(error);
        throw new Error(`Unknown Error: ${JSON.stringify(error)}`);
    }
};

export const formUrlQuery = ({
    searchParams,
    key,
    value,
}: FormUrlQueryParams) => {
    const params = { ...qs.parse(searchParams.toString()), [key]: value };

    return `${window.location.pathname}?${qs.stringify(params, {
        skipNulls: true,
    })}`;
};

export function removeKeysFromQuery({
    searchParams,
    keysToRemove,
}: RemoveUrlQueryParams) {
    const currentUrl = qs.parse(searchParams);

    keysToRemove.forEach((key) => {
        delete currentUrl[key];
    });

    Object.keys(currentUrl).forEach(
        (key) => currentUrl[key] == null && delete currentUrl[key],
    );

    return `${window.location.pathname}?${qs.stringify(currentUrl)}`;
}
