package com.memorypostoffice.api.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
class MasterAccountSetup implements ApplicationRunner {
    private final CenterService centers;
    private final String username;
    private final String password;

    MasterAccountSetup(CenterService centers,
        @Value("${app.center-master-username:}") String username,
        @Value("${app.center-master-password:}") String password) {
        this.centers = centers;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        centers.bootstrapMaster(username, password);
    }
}
