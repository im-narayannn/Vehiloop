import { CommonService, COMMON_ERROR_MESSAGE } from '../../../../../../core/services/common.service';
import { HttpRestClientService } from '../../../../../../core/security/http-client.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import {SessionHelperService} from '../../../../../../core/security/session-helper.service';
import { Product, ProductDetail, Category, ProductList} from './products.model';

@Injectable()
export class ProductsService implements Resolve<any>
{
    productList: Product[] = new Array<Product>();
    product: Product;

    managerCompanyId:number = null;

    products: any[];
    onProductListChanged: BehaviorSubject<Product[]> = new BehaviorSubject([]);
    onProductPageChanged: BehaviorSubject<any> = new BehaviorSubject({});

    _getAllProductsEndPoints = 'otak/item/getAllItemByCompanyId';//managerId;

    size: number;
    page: number;

    constructor(
        private httpRestClient: HttpRestClientService,
        private sessionHelper: SessionHelperService,
        private commonService: CommonService,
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
            this.getCompanyId();
    }

    getCompanyId(){
        this.commonService.getManagerCompanyId().subscribe(
            response=>{
                this.managerCompanyId = response;
                this.getProducts();
            },
            error=>{
                this.httpRestClient.showMessage(COMMON_ERROR_MESSAGE);
            }
        )
    }

    getProducts(requiredSize?: number, pageNumber?: number,searchKeyword?:string){
        let managerId = this.commonService.getManagerId();
        let params = new HttpParams()
                        .set("size",this.commonService.getPageSize(requiredSize).toString())
                        .set("page",this.commonService.getCurrentPage(pageNumber).toString());
  
        if(searchKeyword){
            params = params.append("searchKeyword",searchKeyword);
        }
        this.httpRestClient.search(this._getAllProductsEndPoints+"/"+this.managerCompanyId, params).subscribe(
            (httpResponse: ProductList) => {
                if(httpResponse.content){
                   // if(httpResponse.content.length>0){
                        let i: number = 0;
                        this.productList = new Array<Product>();
                        this.productList = httpResponse.content;
                        this.onProductListChanged.next(this.productList);
                        this.onProductPageChanged.next(httpResponse);
                    //}
                }
            },
            error => {
                this.httpRestClient.showMessage('Something went wrong. Please try later');
            }
        );
    }

}
