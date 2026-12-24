import type {
    ScenarioMember,
    ScenarioRole,
} from "@simotion/shared";

import type {
    StoredUser,
} from "../dal/repositories/user.repository.js";

export function toScenarioMember(
    user: StoredUser,
    role: ScenarioRole,
): ScenarioMember {
    return {
        userId: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role,
    };
}