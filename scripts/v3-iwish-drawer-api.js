function getWishlist(){
	return iWish.getWishlist();
}

function getCounter() {
	return iWish.getCounter();
}

function getCurrentCategory(){
	return iWish.getCurrentCategory();
}

function setCurrentCategory(catId,catName){
	iWish.setCurrentCategory(catId,catName);
}

function removeFromWishlist(pId, vId, catId=0) {
	let parentEl = document.querySelector('.iWishAddColl[data-variant="'+vId+'"]');//for Collection Page
	let productEl = document.querySelector('.iWishAdd[data-variant="'+vId+'"]');//for Product Page
	if(parentEl !== null){
	  iWish.setIwishRemoved(parentEl);	
	}
	if(productEl !== null){
		iWish.setIwishRemoved(productEl);  
	}
	return iWish.iwishRemove(vId, pId, catId);
}

async function removeAllFromWishlist(catId,callback){
	console.log("Remove ALL::",iWish.custId)
	if (iWish.custId > 0) {
		//server call
		await iWish.requestToSever('removeAllWishlist/' + iWish.custId + '?category_id='+catId,null,'DELETE');
		callback()
	}else{
        localStorage.removeItem('iwish_list');
		callback()
	}
	let iWishAddElm = document.querySelectorAll('.iwishAdded');
	console.log("iWishAddedElm::",iWishAddElm.length)
	iWishAddElm.forEach( elm => {
		if(elm.innerHTML=='') { elm.innerHTML = window.iWishData.iwish_add_txt; }
		iWish.setIwishRemoved(elm);			
	});
}

function updateWishlist(pId, vId, qty=null, catId=null) {
  if(iWish.custId>0) {
	  let data = '';
	  if(qty!=null) {
		  iWish.iWishlist.set(vId, qty);
		  iWish.setWishlist(); // update storage            
		  data = "customer_id="+iWish.custId+"&product_id="+pId+"&variant_id="+vId+"&product_qty="+qty;
	  }
	  else if(catId!=null) {
		  data += "customer_id="+iWish.custId+"&product_id="+pId+"&variant_id="+vId+"&category_id="+catId;
	  }
	  return data!='' ? iWish.requestToSever("updateWishlist", data,'PUT') : false;
  } else {
	if(qty!=null){
	  iWish.iWishlist.set(vId, qty);
	  iWish.setWishlist();
	}
	return({"result":"OK","errors":''})
  }
}

async function fetchWishlist(limit=10, page=1, catId=0) {
	const iwish_c_code = window.iWishData.country ? window.iWishData.country : Shopify.country;
	const is_b2b_store = window.iWishData.b2b_store ? window.iWishData.b2b_store : "false";
	var path = "fetchWishlistData/";
	if(is_b2b_store=="true"){
		path = "b2b/fetchWishlistData/";
	}
	console.log("::v3-iwish-drawer-api:b2b_store::",is_b2b_store );
	if (iWish.custId > 0) {
		let data = await catId != 0 ? 'category_id=' + catId +'&c_code=' + iwish_c_code +'&lg_code=' +iWish.locale : 'category_id=' + 0 +'&c_code=' + iwish_c_code+'&lg_code=' +iWish.locale;
		return await iWish.requestToSever(path + iWish.custId + '?page=' + page + '&limit=' + limit,data,'POST');
	}else{
		let totalData = await getWishlist(); 
		let arrayData = JSON.parse(totalData);
		let finalData = arrayData.reverse();
		let startIndex = (page - 1) * limit;
		let endIndex = startIndex + limit;
		let pageData = finalData.slice(startIndex, endIndex);
		let data = "wishlist=" + JSON.stringify(Array.from(pageData)) +'&c_code=' + iwish_c_code +'&lg_code=' +iWish.locale;
		let res = await iWish.requestToSever('fetchWishlistDataWithoutLogin', data, 'POST');
		let totalCount = await getCounter();
		res = await Object.assign(res,{total_records : totalCount});
		return await res
	}
}

function fetchCategory() {
	if(iWish.custId>0) {
		return iWish.fetchCategory();
	}
}

function addCategory(catName) {
	if(iWish.custId>0) {
		let data = "category_name="+catName;
		return iWish.requestToSever("addCategory/"+iWish.custId, data, 'POST',addLocalCategory);
	}
}

function addLocalCategory(response){
	if(response.result !== ""){
		let localCategories = iWish.getCategories();
		localCategories.push(response.result);
		iWish.categories = localCategories;
		iWish.setCategories();
	}
}

function updateCategory(catId, catName) {
	if(iWish.custId>0) {
		// let localCategories = JSON.parse(localStorage.categories);
		let localCategories = iWish.getCategories();
		localCategories.map((category,key) => {
		  if(catId === Object.keys(category)[0]){
			category[Object.keys(category)[0]] = catName
		  }
		  iWish.categories = localCategories;
		  iWish.setCategories();
		})

		let data = "category_id="+catId+"&category_name="+catName;
		return iWish.requestToSever("updateCategory/"+iWish.custId, data, 'PUT');
	}
}

function removeCategory(catId) {
	if(iWish.custId>0) {
		let data = "category_id="+catId;

		let localCategories = iWish.getCategories();
		remainArray = localCategories.filter(function( obj ) {
		  return Object.keys(obj)[0] !== catId;
		});
		iWish.categories = remainArray;
		iWish.setCategories();

		return iWish.requestToSever("removeCategory/"+iWish.custId, data, 'POST', categoryDelete);
	}
}

function categoryDelete(response) { 
	if(response.result === "Ok"){
		let iWishlist = new Map();
		localStorage.iwish_sync = false;
		localStorage.iwish_list = JSON.stringify(Array.from(iWishlist));
		iWish.iWishlist = iWishlist;
		iWish.syncWishlist();
		iWish.setCounter();

		const iwishColl = document.querySelectorAll(".iWishAddColl");
		if(iwishColl.length) {
		for (var i = 0; i < iwishColl.length; i++) {
			  iwishColl[i].classList.add("iwishcheck");
		   }
		}
		setTimeout(() => {
		  iWish.checkIwishColl()
		}, 2000);
	}
}

//get the cart_counter
let cart_count = window.iWishData.cart_counter

// add product to cart
function addToCart (vId,quantity){
	const data = {'items': [{
	 'id': vId,
	 'quantity': quantity
	}]}
			
	return fetch(window.Shopify.routes.root + 'cart/add.js', {
		method: 'POST',
		headers: {
		'Content-Type': 'application/json'
		},
		body: JSON.stringify(data)
	})
	.then(response => {
		if(typeof cart_count !== undefined && cart_count !== ''){
			getAllCartData();    	
		}
		return response.json();
	})
	.catch((error) => {
		console.error('Error:', error);
		return error
	});
}
 
//add all to cart
function addAllToCart (products){
    const data = {'items':products}
	return fetch(window.Shopify.routes.root + 'cart/add.js', {
	  method: 'POST',
	  headers: {
		'Content-Type': 'application/json'
	  },
	  body: JSON.stringify(data)
	})
	.then(response => {
		if(typeof cart_count !== undefined && cart_count !== ''){
			getAllCartData();
		}
		return response.json();
	})
	.catch((error) => {
		console.error('Error:', error);
		return error
	});
}

//get total cart data
async function getAllCartData() {
	return await fetch(window.Shopify.routes.root + 'cart.js', {
	  method: 'GET',
	  headers: {
		'Content-Type': 'application/json'
	  }
	})
	.then(response => response.json())
	.then(data => {
		const cartCounterParent = document.querySelectorAll(cart_count);
		cartCounterParent.forEach((item)=> {
			item.innerHTML = data.item_count;
		})
	 })
	.catch((error) => {
		console.error('Error:', error);
		return error
	});
}

//format money
function iwishMoneyFormat (price){
	let result,format  = window.iWishData.money_format;
	let vatInclusionRate = window.iWishData.vat_rate;
	price = parseFloat(price);
	let vatPrice = vatInclusionRate ? ( price / 100 * vatInclusionRate  + price )  : price;
	if (window.iWishData.money_class !== undefined) {
		format = new DOMParser().parseFromString(format, "text/xml");
		format.firstChild.className = `${window.iWishData.money_class}`
		format = format.activeElement.outerHTML;
	}
	const precisionPrice = vatPrice.toFixed(2);
	const activeCurrency = window.iWishData.currency;
	result  = Shopify.formatMoney(precisionPrice,format)
	return result
}