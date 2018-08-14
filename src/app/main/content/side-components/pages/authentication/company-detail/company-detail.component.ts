import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FuseConfigService } from '../../../../../../core/services/config.service';
import { fuseAnimations } from '../../../../../../core/animations';
import {CompanyDetail} from './company-detail.model';
import {CompanyDetailService} from './company-detail.service';
import {Router} from '@angular/router';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import {MatDialog} from '@angular/material';
import {CompanySearchComponent} from './company-search-dialog/company-search.component';

@Component({
    selector   : 'company-details',
    templateUrl: './company-detail.component.html',
    styleUrls  : ['./company-detail.component.scss'],
    animations : fuseAnimations,
    providers  :[CompanyDetailService]
})
export class CompanyDetailComponent implements OnInit
{
    companyDetailForm: FormGroup;
    companyDetailFormErrors: any;
    companyDetail:CompanyDetail=new CompanyDetail();

    constructor(
        private fuseConfig: FuseConfigService,
        private formBuilder: FormBuilder,
        private accountDetailService:CompanyDetailService,
        private router: Router,
        private sessionHelper:SessionHelperService,
        public dialog:MatDialog
    )
    {
        this.fuseConfig.setSettings({
            layout: {
                navigation: 'none',
                toolbar   : 'none',
                footer    : 'none'
            }
        });

        this.companyDetailFormErrors = {
            gstin      : {},
            name       : {}
        };
    }

    ngOnInit()
    {
        this.companyDetailForm = this.formBuilder.group({
            gstin          : ['', [Validators.required,Validators.maxLength(15)]],
            name           : ['',[Validators.required,Validators.maxLength(100)]]
        });

        this.companyDetailForm.valueChanges.subscribe(() => {
            this.onAccountFormValuesChanged();
        });
    }

    createCompany(){
      this.accountDetailService.saveCompany(this.companyDetail).subscribe(
        httpResponse=>{
          this.sessionHelper.set("companyDetailId",httpResponse);
          this.router.navigate(["pages/auth/company-address",{"companyDetailId":httpResponse}]);
        },
        error=>{
           console.log(error);
        }
      );
    }

    openCompanySearchDialog():void{
        let dialogRef = this.dialog.open(CompanySearchComponent, {
        width: '400px'
        // data: { name: this.name, animal: this.animal }
      });

      dialogRef.afterClosed().subscribe(result => {
        if(result!=null || result !=undefined){
          this.companyDetail.parentCompanyId=result.id;
        }
      });
    }
    onAccountFormValuesChanged()
    {
        for ( const field in this.companyDetailFormErrors )
        {
            if ( !this.companyDetailFormErrors.hasOwnProperty(field) )
            {
                continue;
            }

            // Clear previous errors
            this.companyDetailFormErrors[field] = {};

            // Get the control
            const control = this.companyDetailForm.get(field);

            if ( control && control.dirty && !control.valid )
            {
                this.companyDetailFormErrors[field] = control.errors;
            }
        }
    }
}
