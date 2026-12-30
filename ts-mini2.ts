type OrderStatus = 'pending' | 'paid' | 'shipped';

interface Product {

    id: number;
    name: string;
    price: number;
    disCountNote?: string;
}

type PublicProduct = Omit<Product, 'disCountNote'>;

type StatusCount = Record<OrderStatus, number>;

const keybaord: Product = {

    id: 1,
    name: 'Keyboard',
    price: 1500,
};

const mouse: Product = {

    id: 1,
    name: 'Mouse',
    price: 700,
    disCountNote: 'Festive 10%',
};

const items: Product[] = [keybaord, mouse];

const publicItem: PublicProduct = {

    id: 1,
    name: 'keyboard',
    price: 1500,

};

const statusCounts: StatusCount = {

    pending: 2,
    paid: 5,
    shipped: 3,

};

function getFirst<T>(list: T[]): T | undefined {

    return list[0];

}

const firstProduct = getFirst<Product>(items);

function formatPrice(amount: number | string): string {

    if (typeof amount === 'number') {
        return `${amount} THB`;
    }
    return amount.toUpperCase();
}

function formatProductCard({ name, price, disCountNote }: Product): string {

    return disCountNote
        ? `${name} - ${formatPrice(price)} (${disCountNote})`
        : `${name} ${formatPrice(price)}`;

}

type PaymentInfo = { last4: string } | { cashPaid: number };

function getPayLabel(info: PaymentInfo): string {

    if ('last4' in info) {

        return `Card *${info.last4}`;
    }
    return `Cash ${formatPrice(info.cashPaid)}`;

}



interface Idle {

    status: 'idle';
}

interface Ok {
    status: 'ok';
    product: Product;
    pay: PaymentInfo;
}

interface Fail {

    status: 'fail';
    reason: string;
}
type CheckoutState = Idle | Ok | Fail;

/* type checkoutState= 
|{status: 'idle'} 
| {statis:'ok'; product: Product; pay: Paymentinfo}
|{status:'fail'; reason: string};*/


function renderCheckout(state: CheckoutState): string {

    switch (state.status) {

        case 'idle':
            return 'Ready';
        case 'ok':
            return `${formatProductCard(state.product)} | ${getPayLabel(state.pay)}`;
        case 'fail':
            return `Failed: ${state.reason}`;
        default: {
            const exhaustiveness: never = state;
            return exhaustiveness;
        }
    }

}


async function checkoutItem(item: Product | undefined, shouldFail: boolean): Promise<CheckoutState> {

    try {
        if (shouldFail) {
            throw new Error('Payment declined');
        }
        if (!item) {
            throw new Error('Cart is empty');
        }
        return {

            status: 'ok', product: item, pay: { last4: '4242' }
        };
    }

    catch (error: unknown) {
        if (error instanceof Error) {
            return { status: 'fail', reason: error.message };
        }
        return { status: 'fail', reason: 'Unknown error' };
    }


}

async function run(): Promise<void> {

    const c1: CheckoutState = { status: 'idle' };
    const c2 = await checkoutItem(firstProduct, false);
    const c3 = await checkoutItem(firstProduct, true);
    const c4 = await checkoutItem(undefined, false);


    console.log(renderCheckout(c1));
    console.log(renderCheckout(c2));
    console.log(renderCheckout(c3));
    console.log(renderCheckout(c4));
    console.log(formatProductCard(mouse));
    console.log(formatPrice('free'));
    console.log(getPayLabel({ cashPaid: 500 }));
    console.log(publicItem);
    console.log(statusCounts);

}

run();