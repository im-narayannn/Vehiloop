import { CommonService,COMMON_ERROR_MESSAGE } from '../../../../../../core/services/common.service';
import { HttpRestClientService } from '../../../../../../core/security/http-client.service';
import { SessionHelperService } from '../../../../../../core/security/session-helper.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Product, CategoryList, Category, DropDown,UserActivity,User } from '../products/products.model';

@Injectable()
export class ProductService implements Resolve<any>
{
    routeParams: any;
    productObject: Product = new Product();
    managerCompanyId:number = null;

    requestProductId:number = null;
    
    _userListEndpoints                      = 'binos/user-activity/getUsersByManagerId';
    _getSingleProductDetailEndPoint         = 'otak/item/getItemByItemId';

    addNewItemUrl: string                   = 'otak/item/addNewItem';
    removeMappingItemCategoryUrl: string    = 'otak/item/removeMappingItemCategory';
    getCategoryListEndPoints:string         = "otak/category/getCategoryList";//companyId;
    updateProductListEndPoints:string       = "otak/item/updateItem";
    _deleteProductImage:string              = "otak/item/deleteItemImage"//id;

    
    categories:Category[] =[];

    categoryDropdown:DropDown[] = [];
    selectedCategoryDropdown:DropDown[] = [];
    userListDropdown:DropDown[] = [];
    selectedUserListDropdown:DropDown[] = [];

    onProductChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onCategoryListChanged: BehaviorSubject<DropDown[]> = new BehaviorSubject([]);
    selectedCategoryListChanged:BehaviorSubject<DropDown[]> = new BehaviorSubject([]);
    onUserListChanged: BehaviorSubject<DropDown[]> = new BehaviorSubject([]);
    onSelectedUserListChanged: BehaviorSubject<DropDown[]> = new BehaviorSubject([]);

    isImageScreen:boolean = null;

    constructor(
        private http: HttpClient,
        private httpRestClient: HttpRestClientService,
        private sessionHelper: SessionHelperService,
        private commonService:CommonService,
        private router:Router
    )
    {
    }

    // /**
    //  * Resolve
    //  * @param {ActivatedRouteSnapshot} route
    //  * @param {RouterStateSnapshot} state
    //  * @returns {Observable<any> | Promise<any> | any}
    //  */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {

        this.routeParams = route.params;
        let imageParam = route.queryParams['image'];
        this.getManagerCompanyId();
        this.getUsersList();
        if(imageParam){
            this.isImageScreen = true;
        }
        if ( this.routeParams.id == undefined || this.routeParams.id ==null  )
        {
            this.onProductChanged.next(false);    
        }
        else if(this.routeParams.id === 'new'){
            this.onProductChanged.next(false);
        }
        else{
            this.getProductById(this.routeParams.id);
        }

    }

    getManagerCompanyId(){
        this.commonService.getManagerCompanyId().subscribe(
            (response:number)=>{
                if(response){
                    this.managerCompanyId = response;
                    console.log(this.managerCompanyId);
                    this.getCategories();
                }
            },

        )
    }    

    getUsersList(){
        let httpParams = new HttpParams().set("page","0").set("size","1000").set("dt",this.commonService.convertDateTimeLocalToGMT(false,null));;
        this.httpRestClient.search(this._userListEndpoints+"/"+this.commonService.getManagerId(),httpParams).subscribe(
            (response:UserActivity)=>{
                if(response.content.length>0){
                    this.parseUserListDropDown(response);
                }
            },
            error=>{
                this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    parseUserListDropDown(response:UserActivity){
        this.userListDropdown = [];
        response.content.forEach(value=>{
            let dropDown:DropDown = new DropDown();
            dropDown.id = ""+value.userId;
            dropDown.itemName = value.firstName+" "+value.lastName;
            this.userListDropdown.push(dropDown);
        });
        this.onUserListChanged.next(this.userListDropdown);
    }

    deleteImage(id:number){
        this.httpRestClient.deleteData(this._deleteProductImage+"/"+id).subscribe(
            response=>{
                this.httpRestClient.showMessage(" Image Deleted Successfully ");
                if(this.requestProductId){
                    this.getProductById(this.requestProductId);
                }
            },
            error=>{
                this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    parseSelectedUserListDropdown(userList:number[]){
        this.selectedUserListDropdown = [];
        userList.forEach(userId=>{
            this.userListDropdown.forEach(user=>{
                let id:number = +user.id; 
                if(id == userId){
                    this.selectedUserListDropdown.push(user);
                }
            });
        })
        this.onSelectedUserListChanged.next(this.selectedUserListDropdown);
    }

    getProductById(id:number){
            this.requestProductId = id;
            this.httpRestClient.getData(this._getSingleProductDetailEndPoint+"/"+id).subscribe(
                (httpResponse: Product) => {
                    if(httpResponse.id){
                        this.productObject = httpResponse;
                        this.parseSelectedCategoryDropdown(this.productObject);
                        this.onProductChanged.next(httpResponse);
                    }
                },error => {
                    this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
                }
            );     
    }

    parseSelectedCategoryDropdown(product:Product){
        this.selectedCategoryDropdown = [];
        if(product.agentIdList){
            this.parseSelectedUserListDropdown(product.agentIdList);
        }
        if(product.categoryList){
            product.categoryList.forEach(value=>{
                let dropdown = new DropDown();
                dropdown.id         = ""+value.id;
                dropdown.itemName   = value.name;
                this.selectedCategoryDropdown.push(dropdown);
            });
            this.selectedCategoryListChanged.next(this.selectedCategoryDropdown);
        }

    }

    getCategories(){
        let httpParams = new HttpParams().set("page","0").set("size","1000");
        if(this.managerCompanyId){
            this.httpRestClient.search(this.getCategoryListEndPoints+"/"+this.managerCompanyId,httpParams).subscribe(
                (response:CategoryList)=>{
                    if(response.content.length>0){
                        this.parseCategoryDropDown(response);
                    }
                },
                error=>{
                    this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
                }
            )
        }
    }

    parseCategoryDropDown(response:CategoryList){
        this.categoryDropdown = [];
        response.content.forEach(value=>{
            let dropdown = new DropDown();
            dropdown.id = ""+value.id;
            dropdown.itemName = value.name;
            this.categoryDropdown.push(dropdown);
        });
        this.onCategoryListChanged.next(this.categoryDropdown);
    }

    addOrUpdateProduct(requestBody:Product)
    {
        if(requestBody.id){
            this.httpRestClient.updateData(this.updateProductListEndPoints,this.productObject).subscribe(
                httpResponse=>{
                    this.httpRestClient.showMessage('Product Updated Successfully.');
                    this.router.navigate(["/xyloop/otak/products"]);
                },
                error=>{
                    this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
                }
            )
        }
        else{
            this.httpRestClient.postData(this.addNewItemUrl, requestBody).subscribe(
                httpResponse => {
                    this.httpRestClient.showMessage('Product Added Successfully.');
                    this.router.navigate(["/xyloop/otak/products"]);
                    // return httpResponse;
                },
                error => {
                    this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
                }
            );
        }
        // return 'success';
    }

    removeCategory(productId: number, categoryId: number){
        let params = new HttpParams();
        params = params.append("itemId",productId.toString());
        params = params.append("categoryId",categoryId.toString());
        this.httpRestClient.deleteData(this.removeMappingItemCategoryUrl, params).subscribe(
            httpResponse => {
                this.httpRestClient.showMessage('Removed Category from current product' + httpResponse);
            },
            error => {
                this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
            }
        );
    }
}
