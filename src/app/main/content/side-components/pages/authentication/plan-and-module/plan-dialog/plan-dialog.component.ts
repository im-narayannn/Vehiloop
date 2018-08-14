import { CommonService } from './../../../../../../../core/services/common.service';
import { Component, OnInit,Inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../../core/animations';
import {Module,Plan,ModuleSubscription} from '../plan-and-modules.model';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../../core/security/session-helper.service';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material';

@Component({
    selector   : 'fuse-register',
    templateUrl: './plan-dialog.component.html',
    styleUrls  : ['./plan-dialog.component.scss'],
    animations : fuseAnimations
})
export class PlanDialogComponent implements OnInit
{
    planForm: FormGroup;
    planFormErrors: any;
    moduleSubscription:ModuleSubscription=new ModuleSubscription();
    module:Module=new Module();
    minDate:Date=new Date();
    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private router: Router,
        private sessionHelper:SessionHelperService,
        public dilogRef:MatDialogRef<PlanDialogComponent>,
        private commonService:CommonService,
        @Inject(MAT_DIALOG_DATA) public data: any
    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });
        this.module=data;
        this.moduleSubscription.moduleName=this.module.name;
        this.moduleSubscription.moduleId=this.module.id;
        this.planFormErrors = {
            totalUsers: {},
            validity:{},
            startDate:{}
        };
    }

    onNoClick(): void {
      this.dilogRef.close();
    }
    cancel(){
      this.dilogRef.close();
    }

    addModule(){
        if(this.moduleSubscription.startDate){
            this.moduleSubscription.startDate = <any>this.commonService.convertDateTimeLocalToGMT(false,null,this.moduleSubscription.startDate);
        }
        this.dilogRef.close(this.moduleSubscription);
    }

    ngOnInit()
    {
        this.planForm = this.formBuilder.group({
            totalUsers           : ['',[Validators.max(10000),Validators.required]],
            validity            : ['',[Validators.max(1000),Validators.required]]
          //  startDate            : ['',[]]
        });

        this.planForm.valueChanges.subscribe(() => {
            this.onAccountFormValuesChanged();
        });
    }

    selectedCompany(company:any){
      this.dilogRef.close(company);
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
