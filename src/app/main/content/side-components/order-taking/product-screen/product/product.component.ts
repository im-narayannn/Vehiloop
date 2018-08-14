import { ProductsService } from '../products/products.service';
import { API_END_POINT, IMAGE_END_POINT } from '../../../../../../core/security/global';
import { locale } from '../../../../../../navigation/i18n/en';
import { CommonService } from '../../../../../../core/services/common.service';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ProductService } from './product.service';
import { fuseAnimations } from '../../../../../../core/animations';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
// import { Product } from './product.model';
import { Product, Category, ProductDetail, ProductImage, DropDown } from '../products/products.model';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FuseUtils } from '../../../../../../core/fuseUtils';
import { MatSnackBar } from '@angular/material';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { isNullOrUndefined } from '@swimlane/ngx-datatable/release/utils';
import { DropdownSettings } from 'angular2-multiselect-dropdown/multiselect.interface';

@Component({
    selector     : 'xyloop-ordertaking-product-component',
    templateUrl  : './product.component.html',
    styleUrls    : ['./product.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class ProductComponent implements OnInit, OnDestroy
{
    product = new Product();
    pageType: string;
    productForm: FormGroup;

    imageEndPointURL = IMAGE_END_POINT;

    dummyImagePath = "assets/images/ecommerce/product-image-placeholder.png";

    categories:DropDown[] = [];
    selectedCategories:DropDown[] = [];

    users:DropDown[] = [];
    selectedUsers:DropDown[] = [];

    categoryDropdownSettings = {};
    userDropdownSettings = {};

    onProductChanged: Subscription;
    onCategoryListChanged:Subscription;
    selectedCategoryListChanged:Subscription;

    onUserListChanged:Subscription;
    onSelectedUserListChanged:Subscription;
    

    imagePathEndPoints:string = "otak/item/uploadSingleImage";


    selectedTab:number = 0;
    selectedProductId:number = null;;

    constructor(
        private productService: ProductService,
        private formBuilder: FormBuilder,
         public snackBar: MatSnackBar,
        private location: Location,
        private route: ActivatedRoute,
        private commonService:CommonService,
        private productsService:ProductsService
    )
    {

    }

    ngOnInit()
    {
        // Subscribe to update product on changes
        this.selectedCategories = [];
        this.selectedUsers = [];
        this.onProductChanged = this.productService.onProductChanged
                .subscribe(product => {
                    if ( product.id )
                    {
                        this.product = product;
                        this.pageType = 'edit';
                        if(this.product.itemDetail==null){
                            this.product.itemDetail = new ProductDetail();
                        }
                        if(this.productService.isImageScreen){
                            console.log("Image screen");
                            this.selectedTab =1;
                        }
                    }
                    else
                    {
                        this.pageType = 'new';
                        this.product = new Product();
                        this.product.itemDetail = new ProductDetail();
                        this.product.itemImageList = new Array<ProductImage>();
                        this.product.categoryList = new Array<Category>();
                    }
                    this.productForm = this.createProductForm();
        });

        this.onCategoryListChanged = this.productService.onCategoryListChanged.subscribe(
            (categories:DropDown[])=>{
                if(categories.length>0){
                    this.categories = [];
                    this.categories = categories;        
                }
            }
        );



        this.selectedCategoryListChanged = this.productService.selectedCategoryListChanged.subscribe(
            (selectedCategories:DropDown[])=>{
                if(selectedCategories.length>0){
                    this.selectedCategories = [];
                    this.selectedCategories = selectedCategories;
                }
            }
        );

        this.onUserListChanged = this.productService.onUserListChanged.subscribe(
            (users:DropDown[])=>{
                if(users.length>0){
                    this.users = [];
                    this.users = users;
                }
            }
        );

        this.onSelectedUserListChanged = this.productService.onSelectedUserListChanged.subscribe(
            (selectedUsers:DropDown[])=>{
                if(selectedUsers.length>0){
                    this.selectedUsers = [];
                    this.selectedUsers = selectedUsers;
                }
            }
        )

        this.categoryDropdownSettings = { 
            isCollapsedOnInit:true,
            singleSelection: false, 
            text:"Select Category",
            selectAllText:'Select All',
            unSelectAllText:'UnSelect All',
            enableSearchFilter: true
           // classes:"myclass custom-class"
          }; 

        this.userDropdownSettings = {
            isCollapsedOnInit:true,
            singleSelection: false, 
            text:"Select Agent",
            selectAllText:'Select All',
            unSelectAllText:'UnSelect All',
            enableSearchFilter: true
        };
                        
    }

    createProductForm()
    {
        return this.formBuilder.group({
            id              : [this.product.id],
            name            : [this.product.name],
            description     : [this.product.itemDetail!=null?this.product.itemDetail.shortDescription:null],
            unitPrice       : [this.product.unitPrice],
            unitInOrder     : [{value:'',disabled:true},this.product.unitInOrder],
            unitInStock     : [this.product.unitInStock],
            categories      : [this.product.categoryList],
            quantity        : [this.product.unitInStock],
            agentListIds    : [],
            categoryListIds : []
        });
    }


    deleteImage(image:ProductImage){
        this.productService.deleteImage(image.id);        
    }

    setSelectedCategoriesToObject(){
        if(this.selectedCategories.length>0){
            let categoryList = new Array<number>();
            this.product.categoryListIds = [];
            this.selectedCategories.forEach(
                value=>{
                    categoryList.push(+value.id);
                }
            );
            this.product.categoryListIds = categoryList;
            this.product.categoryList = <any>categoryList;
        }
    }
    
    getImagePath(value:string){
        if(value){
            if(value.includes("/")){
                return this.imageEndPointURL+value;
            }
            else{
                return "assets/images/ecommerce/product-image-placeholder.png";
            }
        }
        else{
            return "assets/images/ecommerce/product-image-placeholder.png";
        }
    }

    onFileUploaded(event:any){
        if(this.productService.requestProductId)
            this.productService.getProductById(this.productService.requestProductId);
    }

    setSelectedUserToObject(){
        if(this.selectedUsers.length>0){
            let userList = new Array<number>();
            this.selectedUsers.forEach(value=>{
                userList.push(+value.id);
            });
            this.product.agentIdList =  <any> userList;
        }
    }

    addOrUpdateProduct()
    {
        this.setSelectedCategoriesToObject();
        this.setSelectedUserToObject();
        this.product.companyId = this.productService.managerCompanyId;
        this.productService.addOrUpdateProduct(this.product);
    }

    setDataInProductObject(data:any){
        let product = new Product();
        product.itemDetail.shortDescription
    }

    removeCategory(productId: number,categoryId: number){
        this.productService.removeCategory(productId, categoryId);
    }

    ngOnDestroy()
    {
        this.onProductChanged.unsubscribe();
        this.onCategoryListChanged.unsubscribe();
        this.selectedCategoryListChanged.unsubscribe();
    
        this.onUserListChanged.unsubscribe();
        this.onSelectedUserListChanged.unsubscribe();

        this.productService.isImageScreen = null;
        this.selectedTab = 0;
        console.log(" product component destroyed ");
    }

    
}
