<template>
    <div>
        <!-- Should expand: static class exceeds printWidth -->
        <div
            class="
                absolute
                rounded-full
                border-2
                border-blue-600
                bg-white
                shadow
                cursor-grab
                active:cursor-grabbing
                hover:bg-gray-50
                focus:outline-none
            "
            :style="thumbAStyle"
            tabindex="0"
        ></div>

        <!-- Should NOT expand: dynamic binding -->
        <div :class="dynamicClasses"></div>
        <div v-bind:class="dynamicClasses"></div>

        <!-- Should NOT expand: within printWidth -->
        <div class="flex items-center gap-2"></div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            dynamicClasses: "foo bar baz",
        };
    },
};
</script>
