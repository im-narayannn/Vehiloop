import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';

@Component({
    selector   : 'add-company',
    templateUrl: './add-company.component.html',
    styleUrls  : ['./add-company.component.scss'],
    animations : fuseAnimations
})
export class AddCompany implements OnInit
{
    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private router: Router,
        private sessionHelper:SessionHelperService

    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });
    }
    ngOnInit()
    {

    }
    addCompany(){
      this.router.navigate(["pages/auth/company-detail"]);
    }
    skipCompany(){
      this.router.navigate(["pages/auth/create-plan"]);
    }


}
