package com.memorypostoffice.api.auth;

public enum AccountRole {
    LEGACY, MEMBER, CENTER_ADMIN, MASTER;

    public boolean managesCenters() {
        return this == CENTER_ADMIN || this == MASTER;
    }
}
