import { env} from "../../config/env.js";

export const getAppInfo = () => {
    return {
        name : env.APP_NAME,
        version : "1.0.0",
        author : "Himanshu Dhakad",
    }
}