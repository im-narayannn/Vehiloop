import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {Plan,Modules} from './create-plan.model';
import {CreatePlanService} from './create-plan.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';

@Component({
    selector   : 'create-plan',
    templateUrl: './create-plan.component.html',
    styleUrls  : ['./create-plan.component.scss'],
    animations : fuseAnimations,
    providers  :[CreatePlanService]
})
export class CreatePlanComponent implements OnInit
{
    planForm: FormGroup;
    planFormErrors: any;
    plan:Plan=new Plan();

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private planAndModulesService:CreatePlanService,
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

        this.planFormErrors = {
            planName          : {}
        };
    }

    ngOnInit()
    {
        this.planForm = this.formBuilder.group({
            planName          : ['', [Validators.required,Validators.maxLength(100)]]

        });

        this.planForm.valueChanges.subscribe(() => {
            this.onAccountFormValuesChanged();
        });
    }

    addAllModules(){

    }

    createPlan(){
      let currentUser=<any>this.sessionHelper.get('register');
      let userId=currentUser.userId;
      this.plan.accountId=userId;
      this.planAndModulesService.savePlan(this.plan).subscribe(
        httpResponse => {
          // let userId=httpResponse;
          // let userObject={userId:userId,account:this.account};
          // this.sessionHelper.set("currentUser",userObject);

          this.router.navigate(["pages/auth/add-module",{"id":""+httpResponse.id}]);
        },
        err => {
          console.log(err);
          this.sessionHelper.removeBykey("")
          // this.toastService.showError(err.error.error);
        }
      );
    }

    onAccountFormValuesChanged()
    {
        for ( const field in this.planFormErrors )
        {
            if ( !this.planFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.planFormErrors[field] = {};

            // Get the control
            const control = this.planForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.planFormErrors[field] = control.errors;
            }
        }
    }
}
