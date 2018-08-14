import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {AddParent} from './add-parent.model';
import {AccountDetailService} from './add-parent.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
@Component({
    selector   : 'fuse-register',
    templateUrl: './add-parent.component.html',
    styleUrls  : ['./add-parent.component.scss'],
    animations : fuseAnimations,
    providers  :[AccountDetailService]
})
export class AddParentComponent implements OnInit
{
    addParentForm: FormGroup;
    addParentFormErrors: any;
    addParent:AddParent;

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private accountDetailService:AccountDetailService,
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

        this.addParentFormErrors = {
            parentId      : {},
            childId     : {}
        };
    }

    ngOnInit()
    {
        this.addParentForm = this.formBuilder.group({
            parentId          : ['', [Validators.required,Validators.maxLength(100)]],
            childId       : ['',[Validators.required,Validators.maxLength(100)]]
        });

        this.addParentForm.valueChanges.subscribe(() => {
            this.onParentFormValuesChanged();
        });
        this.addParent=new AddParent();
    }

    updateParent(){
      let currentUser=<any>this.sessionHelper.get('currentUser');
      let userId=currentUser.userId;
      this.accountDetailService.updateParent(userId,this.addParent).subscribe(
        httpResponse => {
          let userId=httpResponse;
          // let userObject={userId:userId,account:this.addParent};
          // this.sessionHelper.set("currentUser",userObject);
          // this.router.navigate(["pages/auth/otp-verification"]);
        },
        err => {
          console.log(err);
          this.sessionHelper.removeBykey("")
          // this.toastService.showError(err.error.error);
        }
      );
    }

    onParentFormValuesChanged()
    {
        for ( const field in this.addParentFormErrors )
        {
            if ( !this.addParentFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.addParentFormErrors[field] = {};

            // Get the control
            const control = this.addParentForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.addParentFormErrors[field] = control.errors;
            }
        }
    }
}
